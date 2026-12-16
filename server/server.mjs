import { createServer } from 'node:http'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001
const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
])

// Секрет для подписи токенов: в реальном приложении задаётся через переменную окружения
const AUTH_SECRET = process.env.AUTH_SECRET ?? 'portfolio-shop-dev-secret'
// Время жизни токена в секундах (7 дней)
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const dbPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'db.json')

async function readDb() {
  const raw = await readFile(dbPath, 'utf8')
  return JSON.parse(raw)
}

async function writeDb(db) {
  const tmpPath = `${dbPath}.tmp`
  await writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8')
  await rename(tmpPath, dbPath)
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': res.getHeader('Access-Control-Allow-Origin') ?? ALLOWED_ORIGINS.values().next().value,
  })
  res.end(body)
}

function applyCors(req, res) {
  const origin = req.headers.origin
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  // Authorization нужен для передачи Bearer-токена из браузера
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1024 * 1024) {
      throw new Error('Body too large')
    }
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) {
    return {}
  }
  return JSON.parse(raw)
}

// ---------- Аутентификация ----------

// Публичное представление пользователя: без хэша пароля и соли
function toPublicUser(user) {
  return { id: user.id, email: user.email, name: user.name }
}

// Токен формата payload.signature, где payload — base64url от JSON {userId, exp}
function signToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ userId, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS }),
  ).toString('base64url')
  const signature = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

// Проверка токена: возвращает userId или null
function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null
  }
  const [payload, signature] = token.split('.')
  const expected = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url')
  const signatureBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (typeof data.userId !== 'number' || typeof data.exp !== 'number') {
      return null
    }
    if (data.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return data.userId
  } catch {
    return null
  }
}

// Извлечение userId из заголовка Authorization: Bearer <token>
function getAuthUserId(req) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return null
  }
  return verifyToken(header.slice('Bearer '.length))
}

// Хэширование пароля: scrypt со случайной солью на пользователя
function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex')
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Проверка непустой строки с ограничением длины
function isValidString(value, minLength) {
  return typeof value === 'string' && value.trim().length >= minLength && value.length <= 100
}

const server = createServer(async (req, res) => {
  applyCors(req, res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const url = new URL(req.url, `http://localhost:${PORT}`)

  try {
    if (req.method === 'GET' && url.pathname === '/api/products') {
      const db = await readDb()
      sendJson(res, 200, db.products)
      return
    }

    const productMatch = req.method === 'GET' && url.pathname.match(/^\/api\/products\/(\d+)$/)
    if (productMatch) {
      const id = Number(productMatch[1])
      const db = await readDb()
      const product = db.products.find((p) => p.id === id)
      if (!product) {
        sendJson(res, 404, { message: 'Товар не найден' })
        return
      }
      sendJson(res, 200, product)
      return
    }

    // Регистрация нового пользователя
    if (req.method === 'POST' && url.pathname === '/api/register') {
      const body = await readJsonBody(req)
      const { email, password, name } = body
      if (!isValidEmail(email) || !isValidString(name, 1)) {
        sendJson(res, 400, { message: 'Нужны корректные email и имя' })
        return
      }
      if (typeof password !== 'string' || password.length < 6) {
        sendJson(res, 400, { message: 'Пароль должен быть не короче 6 символов' })
        return
      }
      const db = await readDb()
      if (db.users.some((u) => u.email === email.toLowerCase())) {
        sendJson(res, 409, { message: 'Пользователь с таким email уже зарегистрирован' })
        return
      }
      const salt = randomBytes(16).toString('hex')
      const user = {
        id: db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1,
        email: email.toLowerCase(),
        name,
        salt,
        passwordHash: hashPassword(password, salt),
      }
      db.users.push(user)
      await writeDb(db)
      sendJson(res, 201, { user: toPublicUser(user), token: signToken(user.id) })
      return
    }

    // Вход существующего пользователя
    if (req.method === 'POST' && url.pathname === '/api/login') {
      const body = await readJsonBody(req)
      const { email, password } = body
      if (!isValidEmail(email) || typeof password !== 'string') {
        sendJson(res, 400, { message: 'Нужны email и пароль' })
        return
      }
      const db = await readDb()
      const user = db.users.find((u) => u.email === email.toLowerCase())
      if (!user) {
        sendJson(res, 401, { message: 'Неверный email или пароль' })
        return
      }
      const hash = Buffer.from(hashPassword(password, user.salt), 'hex')
      const stored = Buffer.from(user.passwordHash, 'hex')
      if (hash.length !== stored.length || !timingSafeEqual(hash, stored)) {
        sendJson(res, 401, { message: 'Неверный email или пароль' })
        return
      }
      sendJson(res, 200, { user: toPublicUser(user), token: signToken(user.id) })
      return
    }

    // Текущий пользователь по токену
    if (req.method === 'GET' && url.pathname === '/api/me') {
      const userId = getAuthUserId(req)
      if (userId === null) {
        sendJson(res, 401, { message: 'Требуется вход' })
        return
      }
      const db = await readDb()
      const user = db.users.find((u) => u.id === userId)
      if (!user) {
        sendJson(res, 401, { message: 'Требуется вход' })
        return
      }
      sendJson(res, 200, toPublicUser(user))
      return
    }

    // Все операции с корзиной доступны только авторизованным
    const cartIdMatch = url.pathname.match(/^\/api\/cart-items\/(\d+)$/)
    const isCartRoute =
      url.pathname === '/api/cart-items' ||
      cartIdMatch !== null

    if (isCartRoute) {
      const userId = getAuthUserId(req)
      if (userId === null) {
        sendJson(res, 401, { message: 'Требуется вход' })
        return
      }

      if (req.method === 'GET' && url.pathname === '/api/cart-items') {
        const db = await readDb()
        // Отдаём только корзину текущего пользователя
        const items = db.cart_items
          .filter((item) => item.userId === userId)
          .map((item) => ({ id: item.productId, productId: item.productId, quantity: item.quantity }))
        sendJson(res, 200, items)
        return
      }

      if (req.method === 'POST' && url.pathname === '/api/cart-items') {
        const body = await readJsonBody(req)
        const { productId } = body
        if (!Number.isInteger(productId)) {
          sendJson(res, 400, { message: 'Нужно поле productId (number)' })
          return
        }
        const db = await readDb()
        if (!db.products.some((p) => p.id === productId)) {
          sendJson(res, 400, { message: 'Товар не найден' })
          return
        }
        const existing = db.cart_items.find((item) => item.userId === userId && item.productId === productId)
        if (existing) {
          existing.quantity += 1
        } else {
          db.cart_items.push({
            id: db.cart_items.reduce((max, item) => Math.max(max, item.id), 0) + 1,
            userId,
            productId,
            quantity: 1,
          })
        }
        await writeDb(db)
        sendJson(res, 201, { ok: true })
        return
      }

      // Изменение количества: в URL теперь productId позиции корзины пользователя
      if (req.method === 'PATCH' && cartIdMatch) {
        const productId = Number(cartIdMatch[1])
        const body = await readJsonBody(req)
        if (!Number.isInteger(body.quantity) || body.quantity < 1) {
          sendJson(res, 400, { message: 'Поле quantity должно быть целым числом >= 1' })
          return
        }
        const db = await readDb()
        const item = db.cart_items.find((entry) => entry.userId === userId && entry.productId === productId)
        if (!item) {
          sendJson(res, 404, { message: 'Позиция корзины не найдена' })
          return
        }
        item.quantity = body.quantity
        await writeDb(db)
        sendJson(res, 200, { ok: true })
        return
      }

      // Удаление позиции корзины пользователя по productId
      if (req.method === 'DELETE' && cartIdMatch) {
        const productId = Number(cartIdMatch[1])
        const db = await readDb()
        const index = db.cart_items.findIndex((entry) => entry.userId === userId && entry.productId === productId)
        if (index === -1) {
          sendJson(res, 404, { message: 'Позиция корзины не найдена' })
          return
        }
        db.cart_items.splice(index, 1)
        await writeDb(db)
        sendJson(res, 200, { ok: true })
        return
      }
    }

    sendJson(res, 404, { message: 'Не найдено' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Внутренняя ошибка сервера'
    if (error instanceof SyntaxError) {
      sendJson(res, 400, { message: 'Некорректный JSON в теле запроса' })
      return
    }
    sendJson(res, 500, { message })
  }
})

server.listen(PORT, () => {
  console.log(`API server запущен: http://localhost:${PORT}`)
})
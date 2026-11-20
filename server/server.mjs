import { createServer } from 'node:http'
import { readFile, writeFile, rename } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001
const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
])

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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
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

function isValidProduct(product) {
  return (
    typeof product.id === 'number' &&
    typeof product.title === 'string' &&
    typeof product.price === 'number' &&
    typeof product.description === 'string' &&
    typeof product.image === 'string'
  )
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

    if (req.method === 'GET' && url.pathname === '/api/cart-items') {
      const cartId = url.searchParams.get('cartId')
      if (!cartId) {
        sendJson(res, 400, { message: 'Обязателен параметр cartId' })
        return
      }
      const db = await readDb()
      const items = db.cart_items.filter((item) => item.cart_id === cartId)
      sendJson(res, 200, items)
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/cart-items') {
      const body = await readJsonBody(req)
      const { cartId, productId } = body
      if (typeof cartId !== 'string' || !Number.isInteger(productId)) {
        sendJson(res, 400, { message: 'Нужны поля cartId (string) и productId (number)' })
        return
      }
      const db = await readDb()
      if (!db.products.some((p) => p.id === productId)) {
        sendJson(res, 400, { message: 'Товар не найден' })
        return
      }
      const existing = db.cart_items.find(
        (item) => item.cart_id === cartId && item.product_id === productId,
      )
      if (existing) {
        existing.quantity += 1
      } else {
        db.cart_items_seq += 1
        db.cart_items.push({
          id: db.cart_items_seq,
          cart_id: cartId,
          product_id: productId,
          quantity: 1,
        })
      }
      await writeDb(db)
      sendJson(res, 201, { ok: true })
      return
    }

    const patchMatch = req.method === 'PATCH' && url.pathname.match(/^\/api\/cart-items\/(\d+)$/)
    if (patchMatch) {
      const id = Number(patchMatch[1])
      const body = await readJsonBody(req)
      if (!Number.isInteger(body.quantity) || body.quantity < 1) {
        sendJson(res, 400, { message: 'Поле quantity должно быть целым числом >= 1' })
        return
      }
      const db = await readDb()
      const item = db.cart_items.find((entry) => entry.id === id)
      if (!item) {
        sendJson(res, 404, { message: 'Позиция корзины не найдена' })
        return
      }
      item.quantity = body.quantity
      await writeDb(db)
      sendJson(res, 200, { ok: true })
      return
    }

    const deleteMatch = req.method === 'DELETE' && url.pathname.match(/^\/api\/cart-items\/(\d+)$/)
    if (deleteMatch) {
      const id = Number(deleteMatch[1])
      const db = await readDb()
      const index = db.cart_items.findIndex((entry) => entry.id === id)
      if (index === -1) {
        sendJson(res, 404, { message: 'Позиция корзины не найдена' })
        return
      }
      db.cart_items.splice(index, 1)
      await writeDb(db)
      sendJson(res, 200, { ok: true })
      return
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

# План: локальный сервер + перевод сайта с Supabase на него

## Текущее состояние
- Данные: Supabase (`src/utils/supabase.ts`), таблицы `products` и `cart_items`; API: `src/utils/productsApi.ts`, `src/utils/cartApi.ts`; идентификатор корзины — UUID в localStorage (`src/utils/cartId.ts`).
- Клиент: React Query (`@tanstack/react-query`), страницы CatalogPage и CartPage. Внешний вид и логика страниц определены уже сейчас и не должны измениться.
- В `.env` — `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (использование прекратим; файл не удаляем — за пределами src).

## Выбранный вариант (подтверждён пользователем)
Node http без новых зависимостей; товары — сгенерированные тестовые (8–10 позиций) в JSON-файле на сервере.

## Изменения

### 1. Новый сервер `server/server.mjs` (+ `server/data/db.json`)
- Чистый Node (`node:http`), порт 3001, без зависимостей.
- JSON-файл `server/data/db.json` — хранилище: `products` (сгенерированные тестовые товары) и `cart_items` (создаётся/меняется запросами, id — автоинкремент). Запись атомарная (tmp + rename).
- Роуты, повторяющие семантику Supabase-запросов:
  - `GET /api/products` → массив Product;
  - `GET /api/cart-items?cartId=...` → массив CartItem;
  - `POST /api/cart-items` {cartId, productId, quantity:1}; если пара уже есть — quantity+1 (как в addCartItem);
  - `PATCH /api/cart-items/:id` {quantity};
  - `DELETE /api/cart-items/:id`.
- CORS: разрешить `http://localhost:5173` (и dev-порт vite); JSON-body парсинг с лимитом; 404 на неизвестные пути; 400 на невалидный body. cartId для GET — обязательный query-параметр.
- Адрес сервера задаётся через `VITE_API_URL` в `.env` (по умолчанию `http://localhost:3001` в коде).

### 2. Переписать клиентские API (внутри `src/`)
- `src/utils/productsApi.ts`: `fetchProducts()` через axios (`axios.get<Product[]>(...)`), тот же тип возврата `Promise<Product[]>`; ошибка ответа → `throw new Error(...)` (сообщения об ошибках на страницах сохранят вид).
- `src/utils/cartApi.ts`: те же 4 функции с той же сигнатурой (fetchCartItems, addCartItem, updateQuantity, deleteCartItem, интерфейс CartItem) поверх REST-роутов, через axios (`axios.get/post/patch/delete`).
- Зависимость axios: в AGENTS.md разрешена, но её нет в package.json → установить `npm install axios` (уточнение пользователя «используй axios» — согласие на установку).
- Новый `src/utils/apiUrl.ts` (или константа в api-файлах): `import.meta.env.VITE_API_URL ?? 'http://localhost:3001'`.
- `src/utils/supabase.ts` — больше не используется; клиентские файлы не должны его импортировать. Сам файл удалить нельзя (за пределами src? — нет, он в src) → удалить `src/utils/supabase.ts` и убрать упоминания VITE_SUPABASE_* из `src/vite-env.d.ts`, добавить `VITE_API_URL`.
- Страницы, компоненты, стили — НЕ трогать (query-ключи, disabled-состояния, тексты останутся прежними).

### 3. Скрипты и зависимости
- `package.json`: `"server": "node server/server.mjs"` + зависимость axios (установка после подтверждения выше).

## Проверка
1. `npm run lint` и `npm run build` — без ошибок.
2. Запуск: `npm run server` (фон) + `npm run dev`.
3. Проверка через браузер (RUFP browser tools): каталог отображает товары, кнопка добавления создаёт позицию в корзине, CartPage: изменение количества ±, удаление, итог пересчитывается; данные сохраняются после перезагрузки страницы (JSON-файл).
4. Внешний вид — по скриншоту совпадает с прежним (маршруты и разметка не менялись).

## Отчёт пользователю
После выполнения — отчёт: что сделано, файлы, как запускать, и какие данные не хватили (фактические данные Supabase для переноса реальных товаров; подтверждение, что реальные данные не нужны).

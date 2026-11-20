# План: корзина без лишних id — позиция = товар

## Решение пользователя
В позициях корзины оставить только `id` (совпадает с id товара) и `quantity`. Полей `id` позиции, `cart_id`, `product_id` больше нет. Корзина становится общей (однопользовательский локальный сервер) — внешний вид и функциональность сайта не меняются.

## Изменения

### 1. Сервер `server/server.mjs`
- `GET /api/cart-items` — без параметра cartId, возвращает весь `cart_items`.
- `POST /api/cart-items` — принимает `{ productId }`; если запись с `id === productId` есть → `quantity += 1`, иначе добавить `{ id: productId, quantity: 1 }` (проверка, что товар существует).
- `PATCH /api/cart-items/:id` и `DELETE /api/cart-items/:id` — `:id` = id товара; искать по `item.id`.
- Из db.json убрать `cart_items_seq`; migration: `cart_items` в файле заменить на пары `{id, quantity}` по текущим данным (id старой позиции → id товара; т.к. порядок добавления 1:1 совпадал, это 1↔1). Данные корзины сохранить: сейчас в корзине 9 шт. (наушники, клавиатура и т.д.).
- CORS, лимиты, ошибки — без изменений.

### 2. Клиент (минимальные правки)
- `src/utils/cartApi.ts`: интерфейс `CartItem { id: number; quantity: number }`; `getCartItems()` без аргумента; `addCartItem(productId)` — только productId; `updateQuantity(id, quantity)` и `deleteCartItem(id)` — без изменений по сигнатуре.
- `src/utils/cartId.ts` — больше не нужен для API: удалить вызовы `getCartId()` из `App.tsx`, `CartPage.tsx`, `ProductCard.tsx`; ключи запросов сделать `['cart']` (единый ключ — invalidateQueries уже использует `['cart']`). Файл `cartId.ts` удалить (генерация UUID больше не нужна).
- `App.tsx`: `useQuery({queryKey:['cart'], queryFn: getCartItems})`, убрать cartId.
- `CartPage.tsx`: `queryKey:['cart']`, `queryFn: getCartItems`; строки собираются по `row.id === item.id`; `updateQuantity/deleteCartItem(item.id)` — как раньше.
- `ProductCard.tsx`: `queryKey:['cart']`, `queryFn: getCartItems`; `quantityInCart` ищем по `item.id === id`; `addCartItem(id)`.
- Внешний вид, тексты, поведение страниц — без изменений.

### 3. Не трогать
`productsApi.ts`, `apiClient.ts`, страницы/CSS кроме перечисленных строк, package.json, .env.

## Проверка
1. Перезапустить `npm run server` (порт 3001) и `npm run dev`.
2. `npm run lint` и `npm run build` — без ошибок.
3. Браузер: каталог показывает 10 товаров; корзина после миграции содержит прежние 9 шт.; «+»/«−» на странице корзины меняют количество; удаление работает; кнопка карточки показывает «В корзине N шт.» и добавляет +1; после перезагрузки корзина сохранена.

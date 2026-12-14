# progress.md — файл прогресса проекта

## Текущее состояние

Интернет-магазин (React 19 + TS + Vite + React Query + axios + react-router-dom 7). Серверная часть — свой Node.js API (`server/server.mjs`) с данными в `server/data/db.json` (products, cart_items). Запуск: `npm run dev` (клиент, :5173) и `npm run server` (API, :3001).

Реализовано:
- Каталог (`/`): список товаров через `useProducts` (React Query), карточки `ProductCard` с переходом на страницу товара по клику на заголовок и картинку (ссылки `Link`).
- Страница товара (`/product/:id`): `useProduct(id)`, эндпоинт `GET /api/products/:id`, `QueryStatus` с retry, обработка невалидного id.
- Корзина (`/cart`): изменение количества, удаление (мутации в `src/hooks/useCartMutations.ts`, инвалидация кэша `['cart']`).
- Переиспользуемая кнопка `AddToCartButton` (components/AddToCartButton) — используется в карточке и на странице товара.
- Шапка: ссылки «Каталог» и «Корзина» со счётчиком; пустой футер.
- Страница 404 (`NotFoundPage`, маршрут `*`).

Проверки: `npm run lint` и `npm run build` проходят без ошибок.

## Хронология этапов

1. Каркас приложения: роутинг (`src/pages.tsx`), каталог с карточками товаров.
2. Сервер API + корзина: cart-items CRUD (GET/POST/PATCH/DELETE), хуки React Query, CartPage.
3. Страница товара: `AddToCartButton` вынесен из ProductCard в отдельный компонент, ProductCard кликабельна (ссылки на заголовке/картинке), маршрут `/product/:id`, эндпоинт `GET /api/products/:id`, ссылка «Каталог» в шапке; исправлена битая кодировка русских строк в `src/App/App.tsx`; убран неиспользуемый импорт в `useCartMutations.ts` (падал lint).

## Важные решения

- Серверное состояние — только React Query (ключи: `['products']`, `['products', id]`, `['cart']`); Redux не используется.
- Переход с карточки — ссылки на заголовке/картинке (не оверлей, по выбору пользователя); картинка-ссылка с `tabIndex={-1}` и `aria-hidden`.
- Кнопка «Добавить в избранное» в ProductCard — пока мёртвая (заглушка без функционала).

## Известные недочёты (кандидаты на доработку)

- Кнопка «Избранное» ничего не делает — убрать или реализовать.
- Цвет `#1e8e3e` (зелёная кнопка «в корзине») захардкожен в `AddToCartButton.css` — вынести в переменную в `index.css`.
- `useProduct` ретраит 404 — можно отключить retry для 404.
- Футер пустой.

## Следующие шаги (приоритет)

1. Оформление заказа (checkout): форма (валидация, a11y), мутация «создать заказ», очистка корзины, страница подтверждения.
2. Тесты: настройка Jest + React Testing Library (зависимостей ещё нет — спрашивать разрешение пользователя на установку), покрытие formatPrice, корзины, каталога.
3. Каталог: поиск (`type="search"`), фильтры по категориям, сортировка; состояние фильтров — уточнить (локально или Redux Toolkit).
4. Адаптивность/полировка: мобильная вёрстка корзины, шапка/футер.

## 2026-12-14: Локальные фото товаров

- Проблема: placehold.co недоступен из сети, все картинки товаров не отображались.
- Скачаны 10 реальных фото с Wikimedia Commons в src/img/ (product-headphones.jpg, product-keyboard.jpg, product-mouse.jpg, product-monitor.jpg, product-ssd.jpg, product-coffee.jpg, product-backpack.jpg, product-bulb.png, product-webcam.jpg, product-powerbank.jpg).
- В server/data/db.json поле image у всех 10 товаров заменено на локальные пути /src/img/... (правка через .Replace по URL-заглушкам, UTF-8 без BOM сохранён).
- Проверено в браузере: каталог и карточка товара (/product/5) показывают реальные фото; в diagnostics старые записи про placehold.co относятся к предыдущим поколениям страницы.
- npm run lint и npm run build проходят без ошибок.

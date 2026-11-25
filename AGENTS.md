# AGENTS.md — правила проекта

Проект: интернет-магазин. Отвечать на русском языке.

## Стек технологий

- React 19 + TypeScript
- Vite
- Redux Toolkit (@reduxjs/toolkit + react-redux)
- axios
- HTML, CSS по методологии БЭМ
- react-router-dom 7
- Jest + React Testing Library

## Структура проекта

```
[name]/
├── src/
│   ├── page/          # страницы приложения
│   │   └── CatalogPage/
│   │       ├── CatalogPage.tsx
│   │       └── CatalogPage.css
│   ├── components/    # переиспользуемые компоненты
│   │   └── ProductCard/
│   │       ├── ProductCard.tsx
│   │       └── ProductCard.css
│   ├── store/         # Redux Toolkit
│   │   ├── index.ts   # configureStore, экспорт store
│   │   ├── hooks.ts   # типизированные useAppDispatch / useAppSelector
│   │   └── <domain>Slice.ts  # слайсы прямо в store (cartSlice.ts, productsSlice.ts, ...)
│   ├── types/         # общие TypeScript-типы и интерфейсы
│   ├── utils/         # вспомогательные функции (camelCase-файлы)
│   ├── img/           # картинки
│   ├── App.tsx        # корневой компонент, роутинг
    ├── pages.tsx      # Роутинг страницы 
│   ├── main.tsx       # точка входа, Provider из react-redux
│   └── index.css      # глобальные стили
└── package.json
```

### Правила структуры

- Одна страница = одна папка в `src/page/`, один компонент = одна папка в `src/components/`.
- Внутри папки файл компонента и его css носят имя компонента (PascalCase): `ProductCard.tsx`, `ProductCard.css`.
- Redux-слайсы лежат только прямо в `src/store/` (по одному файлу на домен, без вложенной папки slices); доступ к стору — только через `useAppDispatch` / `useAppSelector` из `src/store/hooks.ts`.
- Общие типы — в `src/types/`, дублировать интерфейсы в компонентах нельзя.

## БЭМ

- Именование: `блок`, `блок__элемент`, `блок--модификатор` (`product-card`, `product-card__price`, `product-card--selected`).
- Один блок = один css-файл рядом с компонентом.
- Глобальные стили и переменные — только в `src/index.css`.

## Доступность (a11y)

- Иконка внутри кнопки/ссылки без видимого текста — обязательный `aria-label` на контроле; svg внутри — `aria-hidden="true"`.
- Кнопка (`button`) — действия (добавить в корзину, фильтр, отправка формы); ссылка (`Link`/`a` с реальным href) — навигация. `div onClick` и `a href="#"` запрещены.
- Каждый `input` связан с `label` (`htmlFor`/`id` или вложенный label); `placeholder` не заменяет label. Использовать правильные `type`: `email`, `tel`, `password`, `search`, `number`; для списков — `select`.
- Landmarks: ровно один `header`/`nav`/`main`/`footer` на страницу; несколько `nav`/`section` — с `aria-label`.
- Ровно один `h1` на страницу; уровни заголовков без пропусков (h1 → h2 → h3), размер — через CSS.
- Осмысленный `alt` у картинок, описывающий содержание; декоративные — `alt=""`.
- Списки — `ul`/`li` (каталог, меню, фильтры); самостоятельные блоки контента (карточка товара, пост) — `article`.
- Чисто layout-обёртки без смысловой роли могут быть `div`.

## Конвенции кода

- Функциональные компоненты + хуки, никаких классовых компонентов.
- TypeScript strict, типизировать пропсы каждого компонента.
- Имена интерфейсов начинаются с префикса `I` (например, `IProduct`), имена type-алиасов — с префикса `T` (например, `TProductId`).
- Не добавлять комментарии в код.
- Именование: компоненты и страницы — PascalCase, функции/переменные — camelCase, слайсы — `<domain>Slice`.
- Асинхронная логика для Redux — через createAsyncThunk внутри слайсов.
- Соблюдать правила доступности из раздела «Доступность (a11y)».

## Команды

- `npm run dev` — запуск dev-сервера
- `npm run build` — сборка (tsc -b && vite build)
- `npm run lint` — ESLint

После изменений запускать `npm run lint` и `npm run build` — обе команды должны проходить без ошибок.

## Зависимости

Redux Toolkit ещё не установлен. При первом использовании сторов выполнить:
`npm install @reduxjs/toolkit react-redux`
и создать `src/store/index.ts` и `src/store/hooks.ts` по структуре выше.

ИИ может предлагать любые библиотеки, не только из описанного стека. Стек выше — это гарантированно разрешённый набор, но при добавлении любой новой зависимости (в том числе из стека, если её ещё нет в `package.json`) всегда нужно сначала спросить разрешение пользователя и устанавливать только после его согласия. Не добавлять зависимости по собственной инициативе (включая UI-библиотеки); стили — только БЭМ/CSS.

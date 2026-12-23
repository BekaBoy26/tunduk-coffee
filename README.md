# Тундук Coffee

Двуязычный сайт кофейни на русском и кыргызском: меню, галерея, бронирование столиков, личные брони и панель владельца. Приложение работает как один Next.js проект; API обслуживается Express через Next API route, данные хранятся в PostgreSQL на Neon.

## Возможности

- Русская и кыргызская версии сайта.
- Публичные меню, контакты, галерея и доступность столиков.
- Бронирование без регистрации, а также аккаунт клиента по имени, телефону и паролю.
- Вход владельца по имени и паролю; права панели проверяются на сервере.
- Управление бронированиями, меню, столиками, галереей и настройками кафе.
- Prisma ORM, миграции PostgreSQL и общий API rate limit.

## Технологии

Next.js 16 (Webpack), React 19, TypeScript, Express, Prisma 5, PostgreSQL на Neon, next-intl, Zod и bcryptjs.

## Запуск локально

Требуются Node.js 20.9 или новее и npm.

1. Скопируйте `.env.example` в `.env` и укажите подключения к своей базе Neon, JWT secret длиной не менее 32 символов, имя владельца и пароль.
2. Установите зависимости: `npm ci`.
3. Сгенерируйте Prisma Client и примените миграции: `npm run db:generate`, затем `npm run db:migrate`.
4. При первой настройке заполните справочники и создайте/обновите владельца: `npm run db:seed`.
5. Запустите сайт: `npm run dev`.

Локальный сайт: `http://localhost:3000`.

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | Pooler URL Neon для запросов приложения. |
| `DIRECT_URL` | Прямой URL Neon для Prisma migrate. |
| `JWT_SECRET` | Секрет cookie-сессии, минимум 32 символа. |
| `NEXT_PUBLIC_SITE_URL` | Публичный адрес сайта для sitemap, robots и metadata. |
| `OWNER_NAME` | Имя владельца, которое seed записывает в аккаунт. По умолчанию `Владелец Тундук`. |
| `OWNER_PASSWORD` | Пароль владельца для seed, не менее 8 символов. Seed хранит только bcrypt-хэш. |
| `FRONT_URL` | Необязательный origin frontend для CORS; локально по умолчанию `http://localhost:3000`. |

Не добавляйте `.env` или секреты в Git. Клиентские данные аккаунтов сохраняются в Neon; пароли не сохраняются в открытом виде. Код приложения не подключает продуктовую аналитику.

## Деплой на Vercel

1. Импортируйте GitHub-репозиторий `BekaBoy26/tunduk-coffee` в Vercel как Next.js проект, с корневой директорией репозитория. Для проекта, созданного в этой сессии, связанный Vercel project ещё не найден.
2. Добавьте `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` и `NEXT_PUBLIC_SITE_URL` в Vercel Environment Variables для нужных сред (`Production`, `Preview`, `Development`). Для CORS между разными origin добавьте `FRONT_URL`; при обычном same-origin деплое его можно не задавать.
3. Для Node.js Functions используйте Node.js 20.x или 22.x. Команда сборки проекта — `npm run build`; она генерирует Prisma Client и запускает `next build --webpack`. Не переопределяйте стандартный output directory Next.js.
4. Перед первым production-деплоем и после изменений схемы примените миграции командой `npm run db:migrate` из доверенного окружения с production Neon URL. Не запускайте `db:seed` автоматически при каждом деплое: seed обновляет пароль владельца значением `OWNER_PASSWORD`.
5. Первый seed запускайте отдельно после настройки `OWNER_NAME` и `OWNER_PASSWORD`. Не добавляйте пароль владельца в переменные Vercel без необходимости повторно выполнять seed.
6. После деплоя проверьте главную страницу на обоих языках, вход владельца, создание брони и раздел администрирования.

Build script уже включает `prisma generate`, поэтому отдельный Vercel build hook не требуется. Миграции намеренно не запускаются из `build`: сборка Preview не должна изменять базу production.

## Prisma на Windows

Prisma генерирует нативный engine DLL. Если `prisma generate` сообщает, что не может заменить DLL, обычно файл удерживает работающий Next.js/Node.js процесс или IDE-задача. Остановите `npm run dev`, сборки и зависшие Node-задачи, закройте процессы, использующие проект, затем повторите `npm run db:generate` или `npm run build`. Не удаляйте DLL, пока процесс держит файл. На Vercel Prisma Client генерируется в Linux во время сборки, поэтому блокировка Windows DLL к production-сборке не относится.

В этой сессии полный `npm run build` с Next.js 16 и Webpack завершился успешно.

## Команды

| Команда | Назначение |
| --- | --- |
| `npm run dev` | Локальная разработка. |
| `npm run lint` | ESLint для `src`. |
| `npm run build` | Генерация Prisma Client и production build Next.js. |
| `npm start` | Запуск production build локально. |
| `npm run db:generate` | Генерация Prisma Client. |
| `npm run db:migrate` | Применение готовых миграций. |
| `npm run db:seed` | Начальные данные меню, столиков и владелец. |

## Структура

- `src/app/` — страницы, layouts, sitemap и robots.
- `src/components/pages/` — главная, кабинет бронирований и админ-панель.
- `src/pages/api/[...path].ts` — адаптер Next.js к Express API.
- `src/server/`, `src/routes/`, `src/controllers/` — Express middleware, маршруты и обработчики.
- `src/services/` — Prisma, сессия и rate limit.
- `prisma/schema.prisma`, `prisma/migrations/`, `prisma/seed.ts` — база, миграции и seed.

# Тундук Coffee

Next.js приложение для кофейни: страницы RU/KY, внутренний API, авторизация, бронирование и админка. Prisma подключается к Neon через серверные переменные окружения.

## Локальный запуск

1. Node.js 20+ и npm.
2. Создать `.env` на основе `.env.example` для Prisma-команд и при необходимости `.env.local` для Next.js; задать `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `OWNER_EMAIL`, `OWNER_PASSWORD`.
3. `npm install`
4. `npm run db:migrate` и `npm run db:seed`
5. `npm run dev` — сайт и API доступны на `http://localhost:3000`.

## Структура приложения

- `src/app/` — страницы и layout Next.js.
- `src/routes/` — URL и HTTP-методы API, разложенные по доменам.
- `src/controllers/` — обработчики публичных запросов, авторизации, бронирований и админки.
- `src/services/` — Prisma, сессии и ограничение частоты запросов.
- `src/server/app.ts` — middleware Express и подключение API-маршрутов.
- `src/pages/api/[...path].ts` — адаптер API для Next.js.
- `prisma/` — схема, миграции и seed.

API-маршруты собраны в `src/routes/api.routes.ts`; контроллеры и серверная настройка разделены по файлам. Перед production-деплоем применить миграции командой `npm run db:migrate`; новый общий rate limit использует таблицу `api_rate_limits`.

## Команды

- `npm run dev` — локальный сервер
- `npm run build` — Prisma Client и production сборка
- `npm start` — production сервер
- `npm run db:migrate` — применить миграции
- `npm run db:seed` — заполнить базу

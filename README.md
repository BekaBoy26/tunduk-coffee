# Тундук Coffee

Next.js приложение для кофейни: страницы RU/KY, внутренний API, авторизация, бронирование и админка. Prisma подключается к Neon через серверные переменные окружения.

## Локальный запуск

1. Node.js 20+ и npm.
2. Создать `.env.local` на основе `.env.example` и задать `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `OWNER_EMAIL`, `OWNER_PASSWORD`.
3. `npm install`
4. `npm run db:migrate` и `npm run db:seed`
5. `npm run dev` — сайт и API доступны на `http://localhost:3000`.

API маршруты находятся в `src/routes`, обработчики в `src/controllers`, доступ к данным и сессиям в `src/services`. Prisma schema и миграции находятся в `prisma/`.

## Команды

- `npm run dev` — локальный сервер
- `npm run build` — Prisma Client и production сборка
- `npm start` — production сервер
- `npm run db:migrate` — применить миграции
- `npm run db:seed` — заполнить базу

# Тундук Coffee

Монорепозиторий лендинга кофейни: Next.js в `front/` и Express API в `back/`.

## Локальный запуск

1. Установить Node.js 20+ и npm.
2. Создать `back/.env` по `back/.env.example`, заполнить PostgreSQL URL и секреты. Для фронта при необходимости создать `front/.env.local` по `front/.env.example`.
3. `npm install`
4. `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`
5. `npm run dev` (фронт) и отдельно `npm run dev:back` (API).

Фронт использует `/api/*`; для локальной работы rewrites направляют запросы на `http://localhost:4000`. Порт API по умолчанию — `4000`.

## Развёртывание

В Vercel создаются два проекта из этого репозитория: `front` (Root Directory `front`) и `back` (Root Directory `back`). В обоих задаются production-переменные из соответствующих `.env.example`. Подключить Neon PostgreSQL и выполнить миграции до включения бронирований.

## Технологии

Next.js App Router, TypeScript, Tailwind, next-intl, Express, Prisma, PostgreSQL.


# CONTEXT

Файл для продолжения работы после сжатия контекста. Обновлять после каждого этапа.

## Решения пользователя
- Проект в облаке Claude, путь `/home/claude/dentaplant`, push в GitHub (репозиторий пользователь подключит, ждём `owner/repo`).
- LLM по умолчанию Gemini 3.1 Flash Lite (`gemini-3.1-flash-lite`), запасной Groq.
- Скилл unslop из `cursor/plugins`, frontend-design из `anthropics/skills`.
- Цены в UZS, телефоны +998. БД Neon через `neonctl`.
- Обратная связь в админку и в Telegram-бот, тот же бот открывает Mini App.

## Особенности Next 16
- `cacheComponents: true`: динамические данные в `<Suspense>` или `use cache` + `cacheLife`/`cacheTag`.
- Middleware называется `proxy.ts` (в `src/`).
- `updateTag` только в server actions, `revalidateTag(tag, 'max')` в route handlers.
- Документация в `node_modules/next/dist/docs/`.

## Ждём от пользователя
- NEON_API_KEY, GEMINI_API_KEY (+ GROQ_API_KEY), TELEGRAM_BOT_TOKEN, chat id, GitHub repo.

## Статус
- Этап 0 готов.

## Обновление (этапы 1-3 готовы, этап 5 начат)
- Коммиты: 9348bc0 (этап 0), 7cc21ff (этапы 1-3). Remote нет, GitHub не подключён.
- Сеть: закрыты console.neon.tech, api.telegram.org, api.groq.com. Google доступен. Попросил пользователя открыть домены.
- Локальный Postgres 16 для тестов: postgres://dp:dp@localhost:5432/dentaplant (service postgresql start).
- Миграции: db/migrations/*.sql, раннер `npx tsx scripts/db.mts setup|migrate|seed|reset` (pg, TLS для neon).
- Drizzle: src/lib/db/client.ts выбирает neon-http для *.neon.tech, иначе node-postgres.
- Скриншоты: node .shot.mjs URL out.png W H scroll "click=sel;wait=ms;scrollto=sel" (Chrome /usr/bin/google-chrome; playwright install заблокирован).
- `refresh()` из next/cache для обновления маршрута после action без кеш-тегов.

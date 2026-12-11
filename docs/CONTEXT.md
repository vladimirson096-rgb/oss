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

## Обновление (этапы 1-10 готовы)
- Этапы 7-9: ассистент (src/lib/assistant), /api/leads + Telegram, webhook, Mini App /tg.
- Этап 10: 27 юнит-тестов (Vitest), 20 e2e (Playwright, системный Chrome через CHROME_PATH), lint/typecheck/prettier/build чистые, CI в .github/workflows/ci.yml.
- Найдено e2e: абсолютный sr-only в таблице расширял мобильную страницу; маска телефона ломалась при посимвольном вводе; кнопка удаления удаляла с первого клика (переиспользование узла button). Всё исправлено.
- Не сделано без ключей: Neon-проект через neonctl, реальные Gemini/Groq, Telegram на домене, push в GitHub.

## Обновление (живые сервисы)
- Neon: проект `dentaplant` (id dry-snow-31196099, aws-eu-central-1, Postgres 18), БД `dentaplant`, миграции и сид применены. Строка подключения только в .env.local.
- Порт 5432 из облака закрыт: scripts/db.mts ходит в Neon через HTTPS-драйвер (@neondatabase/serverless), к локальному Postgres через pg.
- Не делать `. ./.env.local` в bash: в DATABASE_URL есть `&`.
- Gemini 3.1 Flash Lite отвечает 503 (перегрузка), работает фолбэк на Groq gpt-oss-120b.
- Telegram: бот @Osstem_Tashkent_bot, заявки уходят в чат 8013084 (проверено, telegram_sent=true). Webhook и Mini App ждут https-домен.
- GitHub: репозиторий vladimirson096-rgb/oss, аккаунт к Claude не привязан, push не сделан.

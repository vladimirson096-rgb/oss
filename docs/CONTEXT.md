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

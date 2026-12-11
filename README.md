# Dentaplant

Сайт поставщика дентальных имплантов и стоматологического оборудования в Ташкенте: каталог с ценами в сумах, AI-ассистент, админ-панель, заявки в Telegram и Telegram Mini App.

Документы: [PRD](docs/PRD.md), [SPEC](docs/SPEC.md), [TASKS](TASKS.md), [CONTEXT](docs/CONTEXT.md).

## Стек

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, GSAP + Motion, Neon Postgres + Drizzle, Gemini 3.1 Flash Lite (запасной Groq), Vitest, Playwright.

## Быстрый старт

```bash
npm install
cp .env.example .env.local   # заполните переменные, см. ниже
npm run db:setup             # миграции и стартовые данные
npm run dev                  # http://localhost:3000, админка /admin
```

## База данных Neon через CLI

```bash
npx neonctl auth                                   # или export NEON_API_KEY=...
npx neonctl projects create --name dentaplant --region-id aws-eu-central-1
npx neonctl connection-string --project-id <id> --pooled   # -> DATABASE_URL в .env.local
npm run db:setup
```

Ветка для разработки, чтобы не трогать продакшн-данные:

```bash
npx neonctl branches create --project-id <id> --name dev
npx neonctl connection-string dev --project-id <id> --pooled
```

Миграции лежат в `db/migrations/*.sql` и применяются по порядку командой `npm run db:migrate`. Приложение подключается к Neon через `@neondatabase/serverless` (HTTP). Для локального Postgres используется `pg`, выбор по адресу в `DATABASE_URL`.

## Переменные окружения

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Строка подключения Neon (pooled) |
| `ADMIN_PASSWORD` | Пароль входа в `/admin` |
| `AUTH_SECRET` | Секрет подписи сессии, 32+ символа (`openssl rand -hex 32`) |
| `LLM_PROVIDER` | `gemini`, `groq` или `mock` (офлайн-ответы для тестов) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Ключ Google AI Studio, модель `gemini-3.1-flash-lite` |
| `GROQ_API_KEY`, `GROQ_MODEL` | Запасной провайдер, включается, если задан ключ |
| `KB_MATCH_THRESHOLD` | Порог прямого ответа из базы знаний без LLM, по умолчанию 0.6 |
| `TELEGRAM_BOT_TOKEN` | Токен бота от @BotFather |
| `TELEGRAM_ADMIN_CHAT_ID` | Чат, куда приходят заявки |
| `TELEGRAM_WEBHOOK_SECRET` | Любая случайная строка, Telegram пришлёт её в заголовке |
| `NEXT_PUBLIC_SITE_URL` | Публичный https-адрес сайта |

## Как работает ассистент

1. Вопрос ищется в базе знаний: триграммы и лексемы русского стеммера PostgreSQL.
2. Совпадение выше `KB_MATCH_THRESHOLD`: пользователь получает ответ менеджера, LLM не вызывается.
3. Иначе агент получает 5 ближайших записей, каталог и контакты. Он либо выбирает подходящую запись базы, либо пишет новый ответ.
4. Новый ответ сохраняется в базу знаний со статусом «ждёт проверки». Менеджер проверяет его в разделе «База знаний».
5. Все вопросы и ответы видны в разделе «Сообщения». Там их можно исправить или удалить. Исправленный ответ можно сразу записать в связанную запись базы знаний.

## Telegram-бот и Mini App

1. Создайте бота у @BotFather, токен запишите в `TELEGRAM_BOT_TOKEN`.
2. Задеплойте сайт на https-домен и укажите его в `NEXT_PUBLIC_SITE_URL`.
3. Зарегистрируйте webhook, команды и кнопку меню:
   ```bash
   npm run telegram:setup
   ```
4. Напишите боту `/chatid` из чата, куда должны приходить заявки (личный чат или группа с ботом). Полученный ID запишите в `TELEGRAM_ADMIN_CHAT_ID` и перезапустите приложение.
5. В @BotFather через `/newapp` можно дополнительно создать Mini App с адресом `https://<домен>/tg`, чтобы открывать его по прямой ссылке `t.me/<бот>/<app>`.

Что делает бот:
- `/start` присылает кнопку «Открыть каталог», которая открывает Mini App (`/tg`).
- Обычные сообщения в личке отвечает тот же ассистент, диалоги видны в админке с меткой «Telegram».
- Заявки с сайта и из Mini App приходят в `TELEGRAM_ADMIN_CHAT_ID`. Если отправка не удалась, заявка в админке помечена «Не ушла в Telegram».

Mini App проверяет подпись `initData` на сервере (HMAC-SHA256 по токену бота, срок 24 часа). Заявка из Mini App без валидной подписи отклоняется.

## Проверки

```bash
npm run lint
npm run typecheck
npm run format:check
npm test                      # Vitest, юнит-тесты
npm run build
npm run test:e2e              # Playwright: поднимает Postgres-схему, собирает и запускает сайт на :3100
```

E2E-тестам нужна локальная база Postgres (`E2E_DATABASE_URL`, по умолчанию `postgres://dp:dp@localhost:5432/dentaplant_test`). LLM в тестах заменён провайдером `mock`. Если Chromium для Playwright не установлен, укажите системный Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.

## Деплой

Подходит Vercel или любой Node.js-хостинг. Задайте переменные окружения, выполните `npm run db:migrate` на продакшн-базе, затем `npm run telegram:setup`. Сборка пререндерит главную страницу из базы, поэтому `DATABASE_URL` должен быть доступен на этапе build.

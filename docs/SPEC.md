# SPEC. Osstem Tashkent

## Стек

| Слой | Выбор |
|---|---|
| Фреймворк | Next.js 16 App Router, React 19, TypeScript, Cache Components включены |
| Стили | Tailwind CSS 4 |
| Анимация | GSAP 3 + ScrollTrigger (первый экран), Motion (виджет ассистента, модалки, админка) |
| БД | Neon Postgres, драйвер `@neondatabase/serverless`, ORM Drizzle, миграции `drizzle-kit` |
| Управление БД | `neonctl` (создание проекта, ветки, строки подключения) |
| LLM | `@google/genai`, модель `gemini-3.1-flash-lite`. Запасной: Groq через OpenAI-совместимый REST, модель из `GROQ_MODEL` |
| Авторизация админки | Пароль из `ADMIN_PASSWORD`, JWT в httpOnly cookie (`jose`), проверка в `src/proxy.ts` и в каждом server action |
| Валидация | `zod` |
| Telegram | Bot API через `fetch`, webhook `/api/telegram/webhook`, Mini App `/tg` |
| Тесты | Vitest (юнит), Playwright (e2e) |
| Качество | ESLint (eslint-config-next), Prettier, `tsc --noEmit` |

## Переменные окружения

```
DATABASE_URL=            # Neon pooled connection string
ADMIN_PASSWORD=
AUTH_SECRET=             # 32+ символов для подписи JWT
LLM_PROVIDER=gemini      # gemini | groq
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.1-flash-lite
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
KB_MATCH_THRESHOLD=0.6   # порог прямого ответа из базы без LLM
TELEGRAM_BOT_TOKEN=
TELEGRAM_ADMIN_CHAT_ID=
TELEGRAM_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=
```

## Дизайн

Редизайн под бренд Osstem (декабрь 2026): белый фон, фирменный красный `#e3051b` для кнопок и акцентов, тёмный `#0d0f12` для FAQ и видео, шрифты Manrope (заголовки) и Onest (текст). Первый экран: ролик `public/video/osstem-commercial.mp4` (H.264 720p, звуковая дорожка удалена), постер `osstem-commercial-poster.jpg`, автозапуск без звука, при prefers-reduced-motion показывается постер. Логотип пока набран шрифтом, официальный файл логотипа заменит `src/components/site/Logo.tsx`. Цветовая кодировка диаметров и анимация импланта сохранены. Ниже исходное описание дизайна первой версии.

Тема: анодированный титан. Абатменты и импланты красят анодированием, цвет зависит от напряжения и обозначает диаметр. Этот же цвет на сайте кодирует диаметр импланта в каталоге, поэтому акцентные цвета несут информацию.

| Токен | Hex | Роль |
|---|---|---|
| `--c-paper` | `#EEF2F4` | Фон, холодный операционный белый |
| `--c-ink` | `#102A3A` | Текст, глубокий сине-сланцевый |
| `--c-titanium` | `#7D8B95` | Вторичный текст, линии, сам имплант |
| `--c-gold` | `#C99A2E` | Анодированное золото, главная кнопка, диаметр 4.0 |
| `--c-violet` | `#6A4C9C` | Анодированный фиолетовый, диаметр 3.5 |
| `--c-cobalt` | `#2C6FB7` | Анодированный синий, диаметр 4.5 и 5.0 |
| `--c-bone` | `#D9D2C3` | Кость на разрезе в первом экране |

Шрифты: Unbounded (заголовки, широкий геометрический, кириллица) и Onest (текст и интерфейс).

Макет первого экрана:
```
+---------------------------------------------------------+
| Dentaplant        Каталог  Как заказать  FAQ  Контакты  |
|                                                         |
| Импланты и                    |   ||||||  <- имплант    |
| оборудование                  |   ||||||                |
| со склада в Ташкенте          |  ~~~~~~~~ <- десна      |
|                               |  ######## <- кость      |
| [Открыть каталог] [Заявка]    |   Ø 4.0 / L 10 мм       |
+---------------------------------------------------------+
                                                [ AI ] <- фикс.
```
Текст выровнен по левому краю. Имплант справа закреплён (pin) на время прокрутки и вкручивается в кость на 720 градусов. Это единственная автоматическая анимация сайта. Остальная анимация отвечает на действия: открытие карточки, панели ассистента, переключение вкладок.

Каталог имплантов сделан таблицей (врачи сравнивают размеры), оборудование списком строк с иллюстрацией. Нумерация есть только в блоке «Как заказать», потому что это последовательность.

Учитываются `prefers-reduced-motion`, видимый фокус, контраст AA, вёрстка от 360 px.

## Модель данных

```
site_content  key text PK, value jsonb, updated_at
products      id serial, slug unique, category enum(implant|instrument|equipment),
              name, brand, description, specs json (порядок ключей сохраняется), price_uzs bigint,
              diameter_mm numeric null, in_stock bool, sort int, created_at, updated_at
kb_entries    id serial, question text, answer text,
              source enum(admin|ai), status enum(verified|unverified),
              show_in_faq bool, hits int, search tsvector generated, created_at, updated_at
              индексы: GIN(search), GIN(question gin_trgm_ops)
chat_messages id serial, session_id text, question text, answer text,
              source enum(kb|ai|fallback), kb_entry_id int null, channel enum(web|telegram),
              created_at, updated_at
leads         id serial, name, phone, message, product_id null, channel enum(web|telegram),
              status enum(new|in_progress|closed), telegram_sent bool, created_at
```

## Ассистент

`POST /api/assistant` принимает `{ sessionId, message }`, ответ JSON `{ answer, source }`.

1. Валидация: длина 2..500 символов. Лимит 20 запросов в минуту на IP (in-memory).
2. Поиск в `kb_entries`, 5 кандидатов. `score = max(similarity(question, q), доля лексем запроса, найденных в вопросе записи)`. Лексемы даёт русский стеммер PostgreSQL.
3. `score >= KB_MATCH_THRESHOLD` (0.6): ответ из базы без вызова LLM, `hits + 1`, `source = kb`.
4. Иначе агент получает кандидатов, каталог и контакты и возвращает JSON `{match_id, answer, store}`. Если `match_id` указывает на запись базы, пользователь получает ответ менеджера из базы (`source = kb`). Иначе ответ агента сохраняется в `kb_entries` (`source = ai`, `status = unverified`), если `store = true`. Приветствия и вопросы не по теме не сохраняются.
5. Ошибка обоих провайдеров: `source = fallback`, текст с телефоном менеджера. В базу знаний не пишется.
6. Каждый обмен пишется в `chat_messages`.

## API и действия

| Путь | Назначение |
|---|---|
| `POST /api/assistant` | Вопрос ассистенту |
| `POST /api/leads` | Заявка с сайта или из Mini App (поле `initData` для Telegram) |
| `POST /api/telegram/webhook` | Обновления бота, проверка `X-Telegram-Bot-Api-Secret-Token` |
| Server actions в `src/app/admin/**/actions.ts` | CRUD контента, товаров, базы знаний, сообщений, заявок |

## Форматы

- Цена: `formatUzs(12500000)` даёт `12 500 000 сум` (неразрывные пробелы).
- Телефон: `formatUzPhone("901234567")` даёт `+998 (90) 123-45-67`. Нормализация к `998XXXXXXXXX`. Допустимые коды: мобильные 20, 33, 50, 55, 77, 88, 90, 91, 93, 94, 95, 97, 98, 99 и городские 61, 62, 65, 66, 67, 69, 71, 72, 73, 74, 75, 76, 79.

## Безопасность

- Админские server actions проверяют сессию сами, proxy только перенаправляет.
- Ответы LLM выводятся как текст, без HTML.
- Подпись Telegram `initData` проверяется HMAC-SHA256 по токену бота, срок не старше 24 часов.
- Секреты только в `.env.local`, в репозитории `.env.example`.

## Тесты

- Vitest: форматтеры, валидация телефона, проверка `initData`, выбор ответа из базы.
- Playwright: главная, каталог и модалка, ассистент (LLM заглушен через `LLM_PROVIDER=mock`), заявка, вход в админку, CRUD базы знаний, редактирование и удаление сообщения.

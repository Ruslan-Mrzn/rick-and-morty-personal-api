# Rick and Morty Personal API

REST API для персонажей вселенной Rick and Morty на **Express 5** и **TypeScript**.

## Требования

- Node.js **24.19.0**
- PostgreSQL (схема и данные создаются скриптами проекта)

## Установка

```bash
npm install
```

`npm install` также устанавливает git-хуки (`prepare` → `husky`).

## Переменные окружения

Скопируйте `.env.example` в `.env` и заполните значения:

```bash
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
PORT=3000
```

| Переменная     | Описание                                                        |
| -------------- | --------------------------------------------------------------- |
| `DATABASE_URL` | Строка подключения к PostgreSQL. Без неё приложение не стартует |
| `PORT`         | Порт HTTP-сервера, по умолчанию `3000`                          |

## База данных

```bash
npm run db:schema   # один раз: enum-типы, таблица, индексы
npm run db:seed     # тестовые данные (идемпотентно)
```

`db:schema` не идемпотентен: повторный запуск упадёт на `CREATE TYPE ... already exists`.
Для обновления данных используйте `db:seed`.

## Запуск

```bash
npm run dev    # watch-режим (tsx watch)
npm start      # разовый запуск
```

Сервер поднимется на `http://localhost:3000`. Порт переопределяется переменной окружения `PORT`:

```bash
PORT=4000 npm start
```

## Команды

| Команда               | Описание                               |
| --------------------- | -------------------------------------- |
| `npm run dev`         | Запуск с перезагрузкой при изменениях  |
| `npm start`           | Разовый запуск                         |
| `npm run db:schema`   | Применение схемы БД (один раз)         |
| `npm run db:seed`     | Засеивание тестовыми данными           |
| `npm run check`       | Проверка форматирования и линт (Biome) |
| `npm run check:write` | То же с автоисправлением               |
| `npm run typecheck`   | Проверка типов (`tsc --noEmit`)        |

**Git-хуки:**

- `pre-commit` — `lint-staged`: Biome проверяет и форматирует только staged-файлы (`*.ts`, `*.json`, `*.jsonc`);
- `pre-push` — `npm run typecheck` по всему проекту.

Обход (например, для WIP-коммита): `git commit --no-verify`.

## Структура проекта

```text
db/
├── schema.sql                    # enum-типы, таблица characters, индексы
└── seed.sql                      # тестовые данные

src/
├── server.ts                     # точка входа: listen, обработка ошибок, graceful shutdown
├── app.ts                        # сборка Express-приложения (слои, роутеры, обработчики)
├── routes/                       # привязка URL + HTTP-методов к контроллерам
│   ├── charactersRoutes.ts
│   └── healthRoutes.ts
├── controllers/                  # HTTP ↔ домен: разбор запроса, вызов сервиса, статус
│   ├── charactersController.ts
│   ├── healthController.ts
│   └── errorsController.ts       # 405 Method not allowed
├── services/                     # бизнес-логика, доменные ошибки (HttpError)
│   └── charactersService.ts
├── repositories/                 # SQL-запросы к PostgreSQL
│   └── charactersRepository.ts
├── middlewares/                  # сквозная обработка запросов
│   ├── parseFilters.ts           # валидация query → req.filters
│   ├── validateCharacterBody.ts  # валидация тела POST/PUT → req.characterInput
│   ├── validateCharacterPatchBody.ts # валидация тела PATCH → req.characterPatch
│   ├── validateIdParam.ts        # проверка :id на UUID-формат
│   ├── requestLogger.ts          # лог метода, URL, статуса и времени
│   ├── notFoundHandler.ts        # 404 для неизвестных путей
│   └── errorHandler.ts           # централизованный обработчик ошибок
├── lib/                          # утилиты, не зависящие от HTTP
│   ├── db.ts                     # singleton пула соединений pg
│   ├── validate.ts               # чистые парсеры входных данных
│   └── httpError.ts              # класс ошибки со статусом
└── types/
    ├── character.ts              # доменные типы персонажей
    └── express-augmentation.d.ts # расширение Express.Request (filters, input, patch)
```

## Слои

```
HTTP → routes → middlewares (валидация) → controllers → services → repositories → PostgreSQL
```

- **middlewares** — валидация входных данных на границе HTTP;
- **controllers** — только `req → service → res`, без SQL и валидации;
- **services** — доменная логика, бросают `HttpError` для 404;
- **repositories** — только параметризованный SQL (`$1`, `$2`, …), не знают об HTTP.

## Эндпоинты

### Проверка состояния

| Метод | Путь      | Описание                   | Ответ    |
| ----- | --------- | -------------------------- | -------- |
| GET   | `/health` | Проверка работоспособности | `200 OK` |

Ответ: `{ "ok": true }`

### Персонажи

#### happy-path

| Метод  | Путь                | Описание             | Ответ            |
| ------ | ------------------- | -------------------- | ---------------- |
| GET    | `/characters`       | Список всех          | `200 OK`         |
| GET    | `/characters/stats` | Статистика           | `200 OK`         |
| POST   | `/characters`       | Создание             | `201 Created`    |
| GET    | `/characters/:id`   | Получить одного      | `200 OK` / `404` |
| PUT    | `/characters/:id`   | Полная замена        | `200 OK` / `404` |
| PATCH  | `/characters/:id`   | Частичное обновление | `200 OK` / `404` |
| DELETE | `/characters/:id`   | Удаление             | `204 No Content` |

#### error-path

| Метод    | Путь              | Статус                   | Причина                                                       |
| -------- | ----------------- | ------------------------ | ------------------------------------------------------------- |
| `POST`   | `/characters`     | `400 Bad Request`        | Тело отсутствует (`Request body is required`)                 |
| `POST`   | `/characters`     | `400 Bad Request`        | Неверный JSON (`Invalid JSON`)                                |
| `POST`   | `/characters`     | `400 Bad Request`        | Данные не прошли валидацию (`Invalid character data`)         |
| `GET`    | `/characters`     | `400 Bad Request`        | Неверные query-параметры (`Invalid query parameters`)         |
| `GET`    | `/characters/:id` | `404 Not Found`          | Персонаж с таким `id` не найден                               |
| любой    | `/characters/:id` | `404 Not Found`          | `id` не соответствует формату UUID                            |
| `PUT`    | `/characters/:id` | `400 Bad Request`        | Тело отсутствует / неверный JSON / данные не прошли валидацию |
| `PUT`    | `/characters/:id` | `404 Not Found`          | Персонаж с таким `id` не найден                               |
| `PATCH`  | `/characters/:id` | `400 Bad Request`        | Тело отсутствует / неверный JSON / данные не прошли валидацию |
| `PATCH`  | `/characters/:id` | `404 Not Found`          | Персонаж с таким `id` не найден                               |
| `DELETE` | `/characters/:id` | `404 Not Found`          | Персонаж с таким `id` не найден                               |
| `POST`   | `/characters/:id` | `405 Method Not Allowed` | Метод не поддерживается для пути                              |
| любой    | неизвестный путь  | `404 Not Found`          | Путь не найден (`Not found`)                                  |

## Query-параметры

### Фильтрация списка

`GET /characters?status=alive&species=Human`

| Параметр  | Тип    | Допустимые значения        | Поведение                                          |
| --------- | ------ | -------------------------- | -------------------------------------------------- |
| `status`  | string | `alive`, `dead`, `unknown` | Точное совпадение, регистрозависимо                |
| `species` | string | любая непустая строка      | Поиск **подстроки** без учёта регистра, с `trim()` |

Правила:

- параметры комбинируются по **AND**;
- отсутствующий параметр — фильтр не применяется;
- `?status=ALIVE` → `400` (значение должно совпадать точно);
- `?status=` (пустое значение) → `400`;
- `?species=` (пустое значение) → `400`;
- `?status=alive&status=dead` (массив) → `400`;
- неизвестные параметры (`?page=2`) игнорируются.

Пример: `?species=Hum` найдёт `Human` (`species ILIKE '%Hum%'`).

### Статистика

`GET /characters/stats`

```json
{
  "total": 5,
  "byStatus": { "alive": 3, "dead": 1, "unknown": 1 }
}
```

`byStatus` всегда содержит все три ключа (`alive`, `dead`, `unknown`), включая нулевые.

## Правила валидации

### Тело запроса (POST, PUT)

Все поля обязательны:

| Поле       | Тип    | Ограничения                                     |
| ---------- | ------ | ----------------------------------------------- |
| `name`     | string | непустая строка                                 |
| `status`   | string | `alive` \| `dead` \| `unknown`                  |
| `species`  | string | непустая строка                                 |
| `location` | string | непустая строка                                 |
| `gender`   | string | `male` \| `female` \| `genderless` \| `unknown` |
| `age`      | number | конечное число `>= 0`                           |

Строковые поля обрезаются (`trim()`). Лишние поля игнорируются.

### Тело запроса (PATCH)

- хотя бы одно поле из списка выше;
- поле `id` запрещено;
- проверяются только переданные поля.

## Примеры запросов

**POST /characters**

```json
{
  "name": "Summer Smith",
  "status": "alive",
  "species": "Human",
  "location": "Earth (C-137)",
  "gender": "female",
  "age": 16
}
```

**PUT /characters/:id**

```json
{
  "name": "Summer Smith",
  "status": "alive",
  "species": "Human",
  "location": "Earth (C-137)",
  "gender": "female",
  "age": 35
}
```

**PATCH /characters/:id**

```json
{
  "status": "dead"
}
```

## Идентификатор персонажа

`id` — UUID v4, генерируется в PostgreSQL (`DEFAULT gen_random_uuid()`). При создании персонажа
(`POST`) `id` передавать не нужно — он приходит в ответе.

Значения `:id`, не соответствующие формату UUID, отбрасываются middleware до обращения к БД
и получают тот же `404`, что и отсутствующий персонаж.

## Формат ошибок

Все ошибки возвращают JSON-объект:

```json
{ "error": "Character not found" }
```

**Возможные сообщения:**

- `Invalid JSON` — тело не распознано как JSON
- `Request body is required` — тело запроса отсутствует
- `Invalid character data` — поля не прошли валидацию
- `Invalid patch data` — поля PATCH не прошли валидацию
- `Invalid query parameters` — неверные query-параметры
- `Character not found` — персонаж не найден либо `id` не является UUID
- `Method not allowed` — метод не поддерживается для пути
- `Not found` — путь не найден
- `Internal server error` — непредвиденная ошибка сервера

**Заголовки ответа:**

- `Content-Type: application/json; charset=utf-8` — для всех JSON-ответов
- `204 No Content` — без тела ответа (DELETE)

## Хранилище

Данные хранятся в PostgreSQL в таблице `characters`. Соединения управляются пулом (`pg.Pool`,
до 5 соединений) в `src/lib/db.ts`.

Схема таблицы:

| Колонка    | Тип                | Ограничения                                               |
| ---------- | ------------------ | --------------------------------------------------------- |
| `id`       | `UUID`             | PRIMARY KEY, `gen_random_uuid()`                          |
| `name`     | `TEXT`             | NOT NULL                                                  |
| `status`   | `character_status` | NOT NULL, enum: `alive`, `dead`, `unknown`                |
| `species`  | `TEXT`             | NOT NULL                                                  |
| `location` | `TEXT`             | NOT NULL                                                  |
| `gender`   | `character_gender` | NOT NULL, enum: `male`, `female`, `genderless`, `unknown` |
| `age`      | `INTEGER`          | NOT NULL, `CHECK (age >= 0)`                              |

Индексы: `characters_status_idx` (по `status`), `characters_species_idx` (по `species`).

Данные переживают перезапуск сервера.

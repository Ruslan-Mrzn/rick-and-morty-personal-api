# Rick and Morty Personal API

REST API для персонажей вселенной Rick and Morty на **Express 5** и **TypeScript**.

## Требования

- Node.js **24.19.0**

## Установка

```bash
npm install
```

`npm install` также устанавливает git-хуки (`prepare` → `husky`).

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
| `npm run check`       | Проверка форматирования и линт (Biome) |
| `npm run check:write` | То же с автоисправлением               |
| `npm run typecheck`   | Проверка типов (`tsc --noEmit`)        |

**Git-хуки:**

- `pre-commit` — `lint-staged`: Biome проверяет и форматирует только staged-файлы (`*.ts`, `*.json`, `*.jsonc`);
- `pre-push` — `npm run typecheck` по всему проекту.

Обход (например, для WIP-коммита): `git commit --no-verify`.

## Структура проекта

```text
src/
├── server.ts                     # точка входа: listen + обработка ошибок сервера
├── app.ts                        # сборка Express-приложения (слои, роутеры, обработчики)
├── routes/                       # привязка URL + HTTP-методов к контроллерам
│   ├── charactersRoutes.ts
│   └── healthRoutes.ts
├── controllers/                  # HTTP ↔ домен: разбор запроса, вызов сервиса, статус
│   ├── charactersController.ts
│   ├── healthController.ts
│   └── errorsController.ts       # 405 Method not allowed
├── services/                     # бизнес-логика, работа с хранилищем
│   └── charactersService.ts
├── data/                         # доменные типы и in-memory хранилище
│   └── characters.ts
├── middlewares/                  # сквозная обработка запросов
│   ├── parseFilters.ts           # валидация query → req.filters
│   ├── requestLogger.ts          # лог метода, URL, статуса и времени
│   ├── notFoundHandler.ts        # 404 для неизвестных путей
│   └── errorHandler.ts           # централизованный обработчик ошибок
├── lib/                          # утилиты, не зависящие от HTTP
│   ├── validate.ts               # чистые парсеры входных данных
│   └── httpError.ts              # класс ошибки со статусом
└── types/
    └── express-augmentation.d.ts # расширение Express.Request полем filters
```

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

| Параметр  | Тип    | Допустимые значения        | Поведение                                 |
| --------- | ------ | -------------------------- | ----------------------------------------- |
| `status`  | string | `alive`, `dead`, `unknown` | Точное совпадение, регистрозависимо       |
| `species` | string | любая непустая строка      | Совпадение без учёта регистра, с `trim()` |

Правила:

- параметры комбинируются по **AND**;
- отсутствующий параметр — фильтр не применяется;
- `?status=ALIVE` → `400` (значение должно совпадать точно);
- `?status=` (пустое значение) → `400`;
- `?species=` (пустое значение) → `400`;
- `?status=alive&status=dead` (массив) → `400`;
- неизвестные параметры (`?page=2`) игнорируются.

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
- `Character not found` — `id` не найден
- `Method not allowed` — метод не поддерживается для пути
- `Not found` — путь не найден
- `Internal server error` — непредвиденная ошибка сервера

**Заголовки ответа:**

- `Content-Type: application/json; charset=utf-8` — для всех JSON-ответов
- `204 No Content` — без тела ответа (DELETE)

## Хранилище

Данные хранятся в памяти (массив в `src/data/characters.ts`) и сбрасываются при перезапуске сервера. `id` генерируется через `randomUUID()` при создании.

# laihua 来华

MVP-сервис для подбора китайских университетов. Студент регистрируется, заполняет анкету, указывает специальность, город, формат обучения, академический балл и языковые данные HSK/IELTS/CSCA. Система рекомендует подходящий университет в Китае и объясняет рекомендацию.

## Стек

- Frontend: React + Vite
- Backend: Node.js + Express
- Auth: JWT
- Password hashing: bcrypt
- Storage: JSON storage для MVP
- UI: русский интерфейс, светлая тема laihua 来华

## Структура проекта

```text
/client
  package.json
  .env.example
  vite.config.js
  /src
    /components
    /context
    /pages
    /services
    /utils

/server
  package.json
  .env.example
  /src
    server.js
    /routes
    /controllers
    /middleware
    /data
    /utils

README.md
.gitignore
```

## Локальный запуск backend

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

Backend по умолчанию запускается на `http://localhost:5000`.

Health check:

```text
GET http://localhost:5000/api/health
```

Ответ:

```json
{
  "status": "ok"
}
```

## Локальный запуск frontend

В новом терминале:

```bash
cd client
npm install
copy .env.example .env
npm run dev
```

Frontend по умолчанию запускается на `http://localhost:5173`.

## Тестовый администратор

```text
email: admin@example.com
password: admin123
```

Администратор хранится в `server/src/data/db.json`, пароль хранится в хешированном виде.

## Основные возможности

- Регистрация и вход студента
- JWT-авторизация
- Роли `student` и `admin`
- Личный кабинет студента
- Рекомендация китайского университета
- Каталог вузов `/universities`
- Детальная страница вуза `/universities/:id`
- Админ-панель со студентами и рекомендациями

## API

- `POST /api/auth/register` - регистрация студента
- `POST /api/auth/login` - вход студента или администратора
- `GET /api/me` - текущий пользователь
- `PUT /api/student/profile` - обновление анкеты студента
- `GET /api/student/recommendation` - текущая рекомендация
- `GET /api/admin/students` - список студентов, только `admin`
- `GET /api/admin/students/:id` - подробная карточка студента, только `admin`
- `GET /api/universities` - список китайских вузов, только с JWT
- `GET /api/universities/:id` - публичная карточка вуза, только с JWT
- `GET /api/health` - health endpoint для Render

## Environment variables

Backend `server/.env`:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Frontend `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Не коммитьте реальные `.env` файлы в GitHub.

## Deploy на Render

Создайте Web Service для backend.

```text
Root Directory: server
Build Command: npm install
Start Command: npm start
```

Environment variables:

```text
JWT_SECRET=<strong-production-secret>
CLIENT_URL=https://your-vercel-frontend-url.vercel.app
NODE_ENV=production
```

После деплоя проверьте:

```text
https://your-render-backend-url.onrender.com/api/health
```

## Deploy на Vercel

Создайте Vercel Project для frontend.

```text
Root Directory: client
Build Command: npm run build
Output Directory: dist
```

Environment variables:

```text
VITE_API_URL=https://your-render-backend-url.onrender.com/api
```

После изменения `VITE_API_URL` перезапустите deploy frontend.

## Важно про JSON storage

JSON storage подходит для MVP/демо. Для production лучше подключить PostgreSQL, Supabase, Neon или другую постоянную базу данных. На Render файловая система не подходит для надежного хранения пользовательских данных между деплоями.

## GitHub

Проект подготовлен к загрузке в публичный репозиторий:

```bash
git init
git add .
git commit -m "Initial laihua project"
```

В репозиторий не должны попадать `node_modules`, реальные `.env`, `dist`, локальные логи и editor-файлы.

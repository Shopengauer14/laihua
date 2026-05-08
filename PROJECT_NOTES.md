# PROJECT NOTES: laihua 来华

## 1. Что это за проект

**laihua 来华** - веб-сервис для подбора китайских университетов для студентов.

Основная идея: студент регистрируется, заполняет анкету, указывает специальность, город, формат обучения, баллы и языковые данные. Система рекомендует подходящий китайский университет и объясняет причину рекомендации.

Роли:

- `student` - студент, заполняет профиль и получает рекомендацию.
- `admin` - администратор, видит зарегистрированных студентов и их рекомендации.

## 2. Текущий стек

- Frontend: React + Vite
- Backend: Node.js + Express
- Auth: JWT + bcrypt
- Database: PostgreSQL через Neon
- Hosting:
  - Frontend: Vercel
  - Backend: Render

## 3. Структура проекта

- `client` - frontend-приложение React + Vite.
- `server` - backend-приложение Express.
- `server/src/db` - подключение к PostgreSQL и инициализация таблиц/seed данных.
- `server/src/repositories` - слой доступа к данным: пользователи, студенты, университеты.
- `server/src/controllers` - обработчики API-запросов.
- `server/src/routes` - Express routes.
- `server/src/middleware` - JWT auth и проверка ролей.

## 4. Основной функционал

- Регистрация студента.
- Вход студента и администратора.
- Личный кабинет студента.
- Подбор китайского университета.
- Страница списка вузов.
- Страница конкретного вуза.
- Админ-панель со студентами и рекомендациями.
- Хранение пользователей, студентов и рекомендаций в PostgreSQL.

## 5. API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- `PUT /api/student/profile`
- `GET /api/student/recommendation`
- `GET /api/universities`
- `GET /api/universities/:id`
- `GET /api/admin/students`
- `GET /api/admin/students/:id`
- `GET /api/health`

## 6. Environment variables

Backend Render:

- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_URL`
- `NODE_ENV=production`

Frontend Vercel:

- `VITE_API_URL`

Локально:

- `server/.env`
- `client/.env`

Не записывать реальные значения секретов в репозиторий или документацию.

## 7. Как обновлять сайт

Стандартный процесс:

```bash
git add .
git commit -m "описание изменений"
git push
```

После `git push`:

- Vercel автоматически обновляет frontend.
- Render автоматически обновляет backend.

## 8. Как проверять после обновления

- Открыть backend health endpoint: `/api/health`.
- Проверить регистрацию нового студента.
- Проверить вход студента.
- Проверить вход админа.
- Проверить страницу `Вузы`.
- Проверить админ-панель.

## 9. Важные замечания

- JSON storage больше не используется в production.
- PostgreSQL работает через `DATABASE_URL`.
- `db.json` можно считать legacy/dev fallback, если он еще остался.
- Не коммитить `.env`.
- Не менять env-переменные без необходимости.
- При изменении структуры БД обновлять `server/src/db/initDb.js` осторожно.
- Не использовать `DROP TABLE` в production.

## 10. Future improvements

- Нормальная система миграций.
- Восстановление пароля.
- Загрузка реальных фото вузов.
- Расширенные фильтры.
- Личный кабинет админа с экспортом студентов.
- Email-уведомления.
- Улучшение алгоритма рекомендаций.
- Мультиязычность RU/EN/CN.

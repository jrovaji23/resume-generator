# Генератор резюме

Фронтенд на React лежит в `frontend`, API на Laravel — в `backend`. Бэкенд удобно открывать через [Laravel Herd](https://herd.laravel.com): он сам поднимает PHP и nginx.

Нужны PHP 8.4, Composer, Node.js и MySQL из Herd. В Herd у сайта `resume-backend` должна быть выбрана версия PHP 8.4.

## Бэкенд

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

В `.env.example` уже прописаны адрес Herd и база `resume_generator` (пользователь `root`, пароль `root`). Если пароль MySQL в Herd другой, поменяй `DB_PASSWORD`.

```bash
mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS resume_generator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --seed
herd link resume-backend
```

Сайт откроется на http://resume-backend.test. Проверка, что Laravel отвечает: http://resume-backend.test/up.

Сид кладёт пять должностей, пять навыков и три шаблона. Этого хватает, чтобы заполнить анкету и скачать PDF. Ещё создаются два аккаунта, пароль у обоих `password`:

- `test@example.com` — обычный пользователь
- `admin@example.com` — администратор, ему доступен раздел `/admin`

## Фронтенд

Сначала должен отвечать бэкенд, иначе форма не загрузит должности, навыки и шаблоны.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Vite выведет адрес, обычно http://localhost:5173. В `frontend/.env` адрес API без слэша в конце:

```
VITE_API_BASE_URL=http://resume-backend.test/api
```

После смены `.env` перезапусти `npm run dev`.

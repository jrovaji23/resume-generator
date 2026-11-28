# Генератор резюме — бэкенд

API на Laravel. Фронтенд ходит на `/api`. Сайт удобно открывать через [Laravel Herd](https://herd.laravel.com): Herd сам поднимает PHP и nginx, отдельно `php artisan serve` не нужен.

Нужны PHP 8.3+, Composer и MySQL из Herd.

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

В `.env.example` уже прописан адрес Herd и база `resume_generator` (пользователь `root`, пароль `root`). Если пароль MySQL в Herd другой, поменяй `DB_PASSWORD`.

Создай базу и залей миграции вместе с тестовыми данными:

```bash
mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS resume_generator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --seed
herd link resume-backend
```

Сайт откроется на http://resume-backend.test. Проверка, что Laravel отвечает: http://resume-backend.test/up.

`db:seed` кладёт пять должностей, пять навыков и три шаблона резюме с вёрсткой. Этого хватает, чтобы заполнить анкету и скачать PDF. Ещё создаются два аккаунта, пароль у обоих `password`:

- `test@example.com` — обычный пользователь
- `admin@example.com` — администратор, ему доступен раздел `/admin`

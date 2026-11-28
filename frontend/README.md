# Генератор резюме — фронтенд

Интерфейс на React и Vite. Запросы уходят на API бэкенда, адрес берётся из `VITE_API_BASE_URL`.

Нужен Node.js. Сначала запусти бэкенд через Laravel Herd, иначе формы не смогут загрузить должности, навыки и шаблоны.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Vite выведет адрес, обычно http://localhost:5173. В `.env` должен быть бэкенд Herd:

```
VITE_API_BASE_URL=http://resume-backend.test/api
```

Без слэша в конце. После смены `.env` перезапусти `npm run dev`.

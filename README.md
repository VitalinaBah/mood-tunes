# MoodTunes 🎵

Інтелектуальний сервіс рекомендацій музики за настроєм користувача.

## Технології

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router v6
- **Backend:** Node.js + Express
- **База даних:** MongoDB + Mongoose
- **Автентифікація:** JWT + bcrypt
- **Зовнішній API:** Last.fm

## Структура проєкту

```
moodtunes/
├── client/   # React SPA
└── server/   # Express REST API
```

## Запуск проєкту

### 1. Встановлення залежностей

```bash
# Бекенд
cd server && npm install

# Фронтенд
cd ../client && npm install
```

### 2. Налаштування змінних середовища

Скопіюй `server/.env.example` → `server/.env` та заповни:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/moodtunes
JWT_SECRET=будь-який-довгий-рядок
LASTFM_API_KEY=ключ з https://www.last.fm/api
```

### 3. Запуск (два термінали)

```bash
# Термінал 1 — бекенд
cd server && npm run dev

# Термінал 2 — фронтенд
cd client && npm run dev
```

Фронтенд: http://localhost:3000  
Бекенд API: http://localhost:5000/api

## API ендпоінти

| Метод | Маршрут | Авт. | Опис |
|-------|---------|------|------|
| POST | /api/auth/register | — | Реєстрація |
| POST | /api/auth/login | — | Вхід, повертає JWT |
| GET | /api/auth/me | ✓ | Дані поточного користувача |
| POST | /api/mood | ✓ | Створити сесію настрою |
| GET | /api/mood/history | ✓ | Історія сесій |
| DELETE | /api/mood/:id | ✓ | Видалити сесію |
| GET | /api/recommendations/:mood | ✓ | Треки з Last.fm |
| POST | /api/reactions | ✓ | Зберегти лайк/дизлайк |
| GET | /api/reactions/liked | ✓ | Улюблені треки |
| DELETE | /api/reactions/:id | ✓ | Видалити реакцію |

# BookNest

BookNest is a MERN-style bookstore project with:

- `frontend`: static HTML/CSS/JS client
- `backend`: Express + MongoDB API using MVC architecture

## Project Structure

```text
files/
├─ frontend/
│  ├─ index.html
│  ├─ css/
│  └─ js/
├─ backend/
│  ├─ src/
│  │  ├─ app.js
│  │  ├─ server.js
│  │  ├─ config/
│  │  ├─ models/
│  │  ├─ controllers/
│  │  ├─ routes/
│  │  ├─ middleware/
│  │  └─ utils/
│  ├─ package.json
│  ├─ .env
│  └─ .env.example
└─ package.json
```

## 1) Install Dependencies

From workspace root:

```bash
npm run install:backend
```

Or manually:

```bash
cd backend
npm install
```

## 2) Environment Variables

Copy `backend/.env.example` to `backend/.env` and set values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/booknest
JWT_SECRET=replace_with_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=*
```

## 3) Run Backend

```bash
npm run backend
```

Health check:

- `GET http://127.0.0.1:5000/api/health`

## 4) Run Frontend

```bash
npm run frontend
```

Then open:

- `http://127.0.0.1:5500`

The frontend calls the backend on `http://127.0.0.1:5000`.

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)

### Books

- `GET /api/books`
- `GET /api/books/:id`
- `POST /api/books` (admin)
- `PUT /api/books/:id` (admin)
- `DELETE /api/books/:id` (admin)

### Orders

- `POST /api/orders` (protected)
- `GET /api/orders/my` (protected)
- `GET /api/orders/:id` (protected)
- `GET /api/orders` (admin)
- `PATCH /api/orders/:id/status` (admin)
- `GET /api/orders/stats` (admin)

### Users

- `GET /api/users/profile` (protected)
- `PUT /api/users/profile` (protected)
- `GET /api/users` (admin)
- `DELETE /api/users/:id` (admin)

## Seed Database

From root:

```bash
npm run seed
```

This clears `books` and `users`, then inserts sample books and an admin account:

- Email: `admin@gmail.com`
- Password: `Admin@123456`

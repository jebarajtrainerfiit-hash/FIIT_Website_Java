# FIIT Jobs

Full-stack career and recruitment platform built with React, Vite, Express, MongoDB and Mongoose.

## Requirements

- Node.js 18 or newer
- MongoDB database

## Frontend

```bash
npm install
npm run dev
npm run build
```

The frontend runs at `http://localhost:5173` by default.

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Configure `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and the seed administrator values in `backend/.env`.
The API runs at `http://localhost:5000`.

## Accounts

- Public registration creates a `student` account.
- A seeded account with the `admin` role manages jobs, courses, applications, enquiries and students.

## Main Routes

- Public website: `/`
- Jobs: `/jobs`, `/jobs/:id`
- Courses: `/courses`
- Services: `/services`, `/services/:id`
- Student login/register: `/login`, `/register`
- Admin login/dashboard: `/admin/login`, `/admin`

## API Health

Check `GET http://localhost:5000/api/health`.

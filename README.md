# Kode Nexus — Backend API

Node.js + Express + SQLite backend for the Kode Nexus quiz platform.

## Setup

```bash
npm install
node index.js       # starts on http://localhost:3000
node seed/seed.js   # populate sample data (run after first start)
```

Copy `.env.example` → `.env` and update `JWT_SECRET`.

## API Quick Reference

### Auth
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login`    — `{ email, password }` → returns `{ token, user }`
- `GET  /api/auth/me`       — requires Bearer token

### Exams / Chapters / Topics
- `GET  /api/exams`
- `GET  /api/exams/:id`                                     → exam + chapters
- `GET  /api/exams/:examId/chapters/:id`                    → chapter + topics
- `POST /api/exams`                *(admin)*
- `POST /api/exams/:examId/chapters`                        *(admin)*
- `POST /api/exams/:examId/chapters/:chapterId/topics`      *(admin)*

### Questions
- `GET  /api/questions?exam_id=&chapter_id=&topic_id=&difficulty=&limit=`
- `GET  /api/questions/:id/solution`  → answer + explanation
- `GET  /api/questions/admin/all`     *(admin)*
- `POST /api/questions`               *(admin)*
- `POST /api/questions/bulk`          *(admin)* — array of questions
- `PUT  /api/questions/:id`           *(admin)*
- `DELETE /api/questions/:id`         *(admin)*

### Attempts & Progress
- `POST /api/attempts/submit`     → auto-grades, returns score + solutions
- `GET  /api/attempts`            → user history
- `GET  /api/attempts/:id`        → full detail
- `GET  /api/attempts/stats/me`   → dashboard stats (avg, best, by exam, by difficulty)

## Auth header
All protected routes need: `Authorization: Bearer <token>`

## Demo accounts (after seed)
- Admin:   admin@knexus.com / admin123
- Student: gaurav@knexus.com / student123

## Deployment (Railway)
Set env vars: `PORT`, `JWT_SECRET`, `FRONTEND_URL`

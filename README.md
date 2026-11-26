# ClientNest — CRM

A full-stack lead management system built with React, Tailwind CSS, Node.js, Express and MongoDB.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Configure the backend
```bash
cd server
cp .env.example .env
```
Edit `.env` and set a strong `JWT_SECRET`. The default local database URL works if MongoDB is running on your machine.

## 2. Start the backend
```bash
cd server
npm install
npm run dev
```
API runs at `http://localhost:5000`.

## 3. Start the frontend (new terminal)
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (usually `http://localhost:5173`).

## 4. Create your account
Use **Create account** on the login screen. Your account and leads are stored in MongoDB. Each user can only access their own leads.

## Features
- JWT-based register, login and logout
- Create, read, update and delete leads
- Lead status pipeline: New, Contacted, Interested, Converted, Lost
- Dashboard metrics and conversion rate
- Search by name, email, company or phone
- Status and source filters
- Responsive layout, validation, loading and error states
- Follow-up date and notes fields (optional extras)

## API
All `/api/leads` routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/leads` | List leads (supports `q`, `status`, `source`) |
| POST | `/api/leads` | Create lead |
| GET | `/api/leads/:id` | Get one lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |

## Project structure
```text
clientnest-crm/
├── client/       React + Vite frontend
└── server/       Express API + Mongoose models
```

## Troubleshooting
- **MongoDB connection error:** make sure MongoDB is running, or replace `MONGODB_URI` with your Atlas URI.
- **Port in use:** change `PORT` in `server/.env`; update `VITE_API_URL` in `client/.env` if needed.
- **CORS error:** frontend runs on port 5173 by default. Set `CLIENT_URL` in backend `.env` to your actual Vite URL.


## Existing database note
If you are upgrading an earlier Leadflow copy, keep your existing `MONGODB_URI` value
(e.g. `mongodb://127.0.0.1:27017/leadflow`). The application branding is now ClientNest;
the database name does not need to change. Keeping it preserves access to existing users and leads.

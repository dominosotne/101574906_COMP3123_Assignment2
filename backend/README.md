# COMP3123 Assignment 2 - Employee Management App

Alikhan Zhilkibayev - 101574906

Full stack app for managing employees. After signing up and logging in, a user can add, view, update, delete and search their own employees. Each employee can have a profile picture.

## Tech stack

- **Frontend:** React (Vite), React Router, Material UI, TanStack Query, Axios
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, bcrypt, Zod, Multer
- **Docker Compose:** MongoDB, mongo-express, backend, frontend

## How to run

With Docker:

```
cp .env.example .env    # set JWT_SECRET and ME_PASSWORD
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:5000 (health check: `/health`)
- mongo-express: http://localhost:8081

Without Docker: start MongoDB locally, copy `.env.example` to `.env` in both folders, then run `npm install` and `npm start` in `backend`, and `npm install` and `npm run dev` in `frontend`.

## Environment variables

- Backend: `MONGODB_URI`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `CORS_ORIGIN`, `AUTH_RATE_LIMIT`, `API_RATE_LIMIT`
- Frontend: `VITE_API_URL`

The `.env.example` files show the format. Real `.env` files are not committed.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/v1/user/signup | Create account |
| POST | /api/v1/user/login | Login with username or email, returns JWT |
| GET | /api/v1/emp/employees | List my employees |
| POST | /api/v1/emp/employees | Add employee (form-data, optional `profile_picture`) |
| GET | /api/v1/emp/employees/search?department=&position= | Search by department and/or position |
| GET | /api/v1/emp/employees/{eid} | Get one employee |
| PUT | /api/v1/emp/employees/{eid} | Update employee (can replace picture) |
| DELETE | /api/v1/emp/employees?eid={eid} | Delete employee |
| GET | /health | Health check |

## Notes

- Passwords are hashed with bcrypt. The JWT is stored in localStorage and an Axios interceptor adds it to every request. On a 401 the app logs the user out.
- The backend checks the owner on every request, so users only see their own employees.
- Pictures can be JPG, PNG or WebP up to 2 MB. They are saved with random file names in `backend/uploads` (a Docker volume).
- Search runs on the backend, is case-insensitive and matches part of a word.
- CORS only allows the frontend URL. Login and signup are rate limited.

## Testing

I tested the API with Postman. The collection is `backend/postman/Assignment2_API.postman_collection.json`: signup, login, CRUD with picture upload, search, and invalid uploads. Screenshots are included in the submission.

## Known limitations

- The token is in localStorage. An httpOnly cookie would be safer.
- There is no refresh token, so you have to log in again after 1 hour.
- Images are stored locally, not in cloud storage.

# Full-Stack JWT Authentication

Production-oriented reference app: **React + Tailwind + Axios** on the frontend, **Express + MongoDB + Mongoose** on the backend, with **access + refresh JWTs**, **HTTP-only refresh cookies**, **rotating refresh sessions**, and **role-based admin routes**.

---

## Repository layout

| Path | Role |
|------|------|
| `backend/src/server.js` | Entry: connects MongoDB, starts HTTP server |
| `backend/src/app.js` | Express app: security headers, CORS, JSON, cookies, routes, errors |
| `backend/src/config/` | `env.js` (dotenv + config), `database.js` (Mongoose) |
| `backend/src/models/` | Mongoose schemas (e.g. `User.js`) |
| `backend/src/controllers/` | Request handlers (thin: parse → service logic → response) |
| `backend/src/routes/` | HTTP paths wired to controllers + middleware |
| `backend/src/middleware/` | Auth, admin gate, validation result handler, errors |
| `backend/src/validators/` | `express-validator` rule sets |
| `backend/src/utils/` | JWT helpers, API responses, email, hashing, async wrapper |
| `backend/scripts/promoteToAdmin.js` | CLI to set `role: 'admin'` for an email |
| `frontend/src/api/client.js` | Axios instance, `Authorization` header, refresh-on-401 queue |
| `frontend/src/context/AuthContext.jsx` | Session bootstrap, `loginWithTokens`, `logout` |
| `frontend/src/components/` | Reusable UI (`Navbar`, `ProtectedRoute`, forms, etc.) |
| `frontend/src/pages/` | Screen-level components (Login, Register, Dashboard, …) |

---

## JWT flow (step by step)

1. **Register / login** — Server validates input, checks password with `bcryptjs`, then issues:
   - **Access JWT** (short-lived, e.g. 15m): returned in JSON; the SPA stores it in **memory + `localStorage`** for reloads.
   - **Refresh JWT** (longer-lived, e.g. 7d): returned in an **HTTP-only, `SameSite=Lax`** cookie. The **raw string is never stored in MongoDB** — only a **SHA-256 hash** of that string is saved under `user.refreshSessions[]` with an expiry.
2. **Protected API calls** — Browser sends `Authorization: Bearer <accessToken>`. `authenticate` middleware verifies the access JWT with `JWT_ACCESS_SECRET` and attaches `req.user`.
3. **Access token expires** — Axios gets `401`. The **response interceptor** issues a **single** `POST /api/auth/refresh-token` (other parallel 401s await the same promise). The browser automatically sends the **httpOnly refresh cookie**.
4. **Refresh endpoint** — Verifies refresh JWT with `JWT_REFRESH_SECRET`, checks the hash exists and is not expired, **removes the old session**, issues **new access + refresh** pair, **sets a new cookie**, stores the **new hash** (rotation).
5. **Logout** — Clears the cookie and removes the matching refresh session document from the user.
6. **Password reset** — Opaque token emailed (or logged in dev); only a **hash** is stored until used; successful reset clears refresh sessions.

---

## Middleware (what each layer does)

- **`authenticate`** — Reads `Authorization: Bearer`, verifies **access** JWT, sets `req.user = { id, email, role }`. Returns `401` if missing/invalid.
- **`requireAdmin`** — After `authenticate`, returns `403` unless `req.user.role === 'admin'`.
- **`validate`** — After `express-validator` chains, sends `422` with `{ success: false, errors: [...] }` if invalid.
- **`errorMiddleware`** — Maps Mongoose, duplicate key, and JWT errors to consistent JSON.

---

## Token generation and verification

- **Generation** — `backend/src/utils/jwt.utils.js` calls `jsonwebtoken.sign` with separate **secrets** and **expiry** for access vs refresh, plus `issuer` / `audience` to reduce token confusion across apps.
- **Verification** — Access: `verifyAccessToken` in auth middleware. Refresh: `verifyRefreshToken` in `refreshAccessToken` controller before DB checks.
- **Storage** — Refresh **hashes** live in `User.refreshSessions` (see `backend/src/utils/tokenCrypto.js`).

---

## Frontend ↔ backend connection

- **Development** — `frontend/vite.config.js` **proxies** `/api` → `http://localhost:5000`. The browser calls **same origin** (`http://localhost:5173/api/...`), so cookies behave predictably with `SameSite=Lax`.
- **Axios** — `withCredentials: true` so cookies flow on cross-origin setups when you configure CORS + cookie flags (see deployment).
- **Base URL** — `import.meta.env.VITE_API_BASE_URL ?? '/api'` in `frontend/src/api/client.js`.

---

## Installation

**Prerequisites:** Node.js 18+, MongoDB (local or [Atlas](https://www.mongodb.com/atlas)).

### Backend

```powershell
cd backend
copy .env.example .env
# Edit .env — set JWT secrets, MONGODB_URI, CLIENT_URL
npm install
npm run dev
```

Server listens on `http://localhost:5000` (or `PORT`).

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Keep the backend running in another terminal.

### Make a user an admin

```powershell
cd backend
npm run promote-admin you@example.com
```

---

## Environment variables

**Backend** — see `backend/.env.example`:

- `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`
- `CLIENT_URL` — exact SPA origin for CORS (e.g. `http://localhost:5173`)
- `COOKIE_SECURE` — set `true` when served over HTTPS
- SMTP fields for real password-reset email; if omitted, the reset URL is **printed in the server console** during development

**Frontend** — optional `frontend/.env.example`:

- `VITE_API_BASE_URL` — e.g. `https://api.yourdomain.com/api` when the SPA and API are on different hosts

---

## API summary

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create user, set refresh cookie, return access token |
| POST | `/api/auth/login` | No | Login, rotate refresh session |
| POST | `/api/auth/logout` | Cookie | Clear session + cookie |
| POST | `/api/auth/refresh-token` | Cookie | Rotate refresh, return new access token |
| POST | `/api/auth/forgot-password` | No | Email/token flow |
| POST | `/api/auth/reset-password` | No | Set new password |
| GET | `/api/auth/me` | Bearer | Current user |
| PATCH | `/api/users/profile` | Bearer | Update name/email |
| PATCH | `/api/users/password` | Bearer | Change password (clears refresh sessions) |
| GET | `/api/admin/users` | Bearer + admin | List users |
| GET | `/api/health` | No | Liveness |

Responses: `{ success, message?, data?, errors? }`.

---

## MongoDB schema (`User`)

- `name`, `email` (unique), `password` (bcrypt, `select: false`)
- `role`: `'user' | 'admin'`
- `refreshSessions[]`: `{ tokenHash, expiresAt }` (not returned to client)
- `passwordResetTokenHash`, `passwordResetExpires` (reset flow)
- `timestamps`: `createdAt`, `updatedAt`

---

## Deployment (checklist)

1. **MongoDB** — Create a cluster (Atlas or self-hosted). Set `MONGODB_URI` on the API.
2. **Secrets** — Generate strong values, e.g. `openssl rand -hex 32` for each JWT secret. Never commit `.env`.
3. **API host** — Deploy Node (Railway, Render, Fly.io, VPS). Set `NODE_ENV=production`, `CLIENT_URL` to your **production SPA URL**, `COOKIE_SECURE=true`, correct `EMAIL_*` if using reset mail.
4. **CORS** — Must allow your SPA origin with `credentials: true` (already configured from `CLIENT_URL`).
5. **Cross-site cookies** — If SPA and API are on **different sites**, set refresh cookie `SameSite=None; Secure` (this template uses `SameSite=lax` — adjust in `auth.controller.js` `refreshCookieOptions` for strict split-domain production).
6. **Frontend** — Build: `npm run build` in `frontend`. Host `dist/` on Netlify, Vercel, S3+CloudFront, etc. Set `VITE_API_BASE_URL` to your public API base (e.g. `https://api.example.com/api`).
7. **Same-origin alternative** — Serve SPA and API behind one domain (e.g. Nginx: `/` → static, `/api` → Node) and keep `baseURL: '/api'` without extra CORS/cookie pain.

---

## Security notes

- Passwords hashed with **bcrypt** (cost 12) in `User` pre-save hook.
- Refresh tokens **rotate** and are **revocable** per session hash.
- **Helmet** for baseline HTTP headers.
- Input validation on both **client UX** and **server** (`express-validator`).
- Do not put refresh tokens in `localStorage`; this app keeps them **httpOnly**.

---

## Scripts

| Command | Where | Purpose |
|---------|--------|---------|
| `npm run dev` | backend | Watch mode API |
| `npm start` | backend | Production start |
| `npm run promote-admin -- <email>` | backend | Grant admin role |
| `npm run dev` | frontend | Vite dev server |
| `npm run build` | frontend | Production bundle |

---

## License

Use freely for learning and as a starter for your own products.

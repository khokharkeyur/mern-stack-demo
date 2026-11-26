# Stockroom

A MERN project with a Next.js App Router frontend, Tailwind CSS, and Axios. The backend uses Express, MongoDB, Mongoose, and JavaScript ES modules. Each backend feature lives in `backend/src/modules` and has its own routes, controller, and model.

## Run locally

Use Node.js 22.9 or newer and a running MongoDB instance. The examples below use PowerShell. Run the backend and frontend in separate terminals.

**Backend** (from the project root)

```powershell
cd backend
npm ci
Copy-Item .env.example .env
$jwtSecret = node -p "require('node:crypto').randomBytes(32).toString('hex')"
(Get-Content .env) -replace '^JWT_SECRET=.*$', "JWT_SECRET=$jwtSecret" | Set-Content .env
npm run dev
```

If `backend/.env` already exists, skip the copy and secret generation commands. Edit `MONGODB_URI` if MongoDB runs elsewhere. `CLIENT_ORIGIN` must match the URL you use to open the frontend.

**Frontend** (from the project root)

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

If `frontend/.env.local` already exists, skip the copy command. The frontend has `/products`, `/register`, and `/login` pages. Adjust `NEXT_PUBLIC_API_URL` if the Express API runs at a different address. [Open Stockroom](http://localhost:3000)

## API

The default base URL is `http://localhost:5000/api`. Send JSON for registration, login, and product writes.

| Method | Path | Request fields |
| --- | --- | --- |
| POST | `/users/register` | `name`, `email`, `password` |
| POST | `/users/login` | `email`, `password` |
| GET | `/products` | |
| GET | `/products/:id` | |
| POST | `/products` | `name`, optional `description`, numeric `price`, whole-number `stock` |
| PUT | `/products/:id` | Full product fields, as for POST |
| DELETE | `/products/:id` | |

Login returns a user and a one-hour JWT. The frontend displays the login result without creating a persistent session. `backend/src/middleware/auth.js` exports `authenticate` for bearer tokens and `authorize(...roles)` for role checks. Both are unmounted, so every product route is public in this setup. Registration assigns the `user` role.

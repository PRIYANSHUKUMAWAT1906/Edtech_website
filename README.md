# TechMantra

TechMantra is a full-stack EdTech learning platform project. It includes a React + Vite frontend and an Express API. The homepage includes course discovery, proposed monthly plans, FAQs, partnership contact links, a sign-in/create-account page, and Techbuddy, a Gemini-powered site assistant. The backend supports Neon PostgreSQL, email/password accounts, a product catalog, and user-owned pending orders. Payment processing is not connected.

## Requirements

- Node.js 22+
- npm

## Project structure

```text
frontend/
  .gitignore
  .env.example
  public/
  src/
    assets/
    components/
      LoginPage.jsx
      ProfilePage.jsx
      Techbuddy.jsx
    api.js
    sections/
    App.jsx
    index.css
    main.jsx
  index.html
  package-lock.json
  package.json
  vercel.json
  vite.config.js
backend/
  .gitignore
  .env.example
  controllers/
    adminController.js
    authController.js
    chatController.js
    healthController.js
    orderController.js
    productController.js
  data/
    .gitkeep
  db/
    pool.js
    schema.sql
    setup.js
  middleware/
    requireAdmin.js
    requireDatabase.js
    requireAuth.js
  routes/
    adminRoutes.js
    authRoutes.js
    chatRoutes.js
    healthRoutes.js
    orderRoutes.js
    productRoutes.js
  package-lock.json
  server.js
  package.json
```

## File guide

| File | Purpose |
| --- | --- |
| `.gitignore` | Keeps dependencies, build output, local environment files, and logs out of Git. |
| `README.md` | Setup, run instructions, commands, and this file guide. |
| `frontend/.gitignore` | Vite-generated frontend-specific ignore rules. |
| `frontend/.env.example` | Optional frontend API origin; leave blank for the local Vite proxy. |
| `frontend/package.json` | Frontend dependencies and development/build scripts. |
| `frontend/package-lock.json` | Exact frontend dependency versions installed by npm. |
| `frontend/index.html` | Vite's HTML entry point and TechMantra document metadata. |
| `frontend/vite.config.js` | Enables React and Tailwind CSS v4 plugins and proxies `/api` to port 5000. |
| `frontend/vercel.json` | Serves the Vite app for the client-side `/login` and `/profile` routes. |
| `frontend/src/main.jsx` | Mounts the React application into the HTML root element. |
| `frontend/src/api.js` | Adds the configured API origin to frontend API requests. |
| `frontend/src/App.jsx` | TechMantra homepage, course search and filters, plan cards, FAQ, login/profile routing, and contact links. |
| `frontend/src/index.css` | Tailwind CSS v4 import and responsive homepage, chatbot, auth, and profile styling. |
| `frontend/src/components/LoginPage.jsx` | Sign-in and account creation form connected to the backend auth API. |
| `frontend/src/components/ProfilePage.jsx` | Signed-in account view with previous orders and the product snapshots in those orders. |
| `frontend/src/components/Techbuddy.jsx` | Chat interface for the Gemini-powered Techbuddy assistant. |
| `frontend/src/components/.gitkeep` | Keeps the components directory in the project structure. |
| `frontend/src/sections/.gitkeep` | Keeps the future sections directory in the project structure. |
| `frontend/src/assets/.gitkeep` | Keeps the future assets directory in the project structure. |
| `frontend/public/.gitkeep` | Keeps the public static-assets directory in the project structure. |
| `backend/.gitignore` | Excludes backend dependencies, local environment files, and logs from Git. |
| `backend/package.json` | Express, Gemini SDK, rate limiter, PostgreSQL, password hashing, JWT, and backend scripts. |
| `backend/package-lock.json` | Exact backend dependency versions installed by npm. |
| `backend/.env.example` | Template for the Neon connection URL, JWT secret, and Gemini API settings. Copy it to `.env` and add your own credentials. |
| `backend/server.js` | Loads environment variables, configures Express/CORS/JSON parsing, and mounts API routes. |
| `backend/db/pool.js` | Reuses a small PostgreSQL connection pool for Neon. |
| `backend/db/schema.sql` | Creates users, products, orders, and order items, with sample course products. |
| `backend/db/setup.js` | Applies the schema and sample product seed to the configured database. |
| `backend/middleware/requireAuth.js` | Verifies signed JWT access tokens for protected API requests. |
| `backend/middleware/requireDatabase.js` | Returns a clear service-unavailable response when `DATABASE_URL` is missing. |
| `backend/middleware/requireAdmin.js` | Checks the user's current database role for every admin request. |
| `backend/routes/adminRoutes.js` | Registers protected admin profile, product management, and order-view routes. |
| `backend/controllers/adminController.js` | Returns admin profile, archives/updates products, and lists all orders for admins. |
| `backend/routes/authRoutes.js` | Registers, signs in, and returns the current user. |
| `backend/controllers/authController.js` | Validates credentials, hashes passwords, and issues JWT tokens. |
| `backend/routes/productRoutes.js` | Provides public product catalog endpoints. |
| `backend/controllers/productController.js` | Reads active products from PostgreSQL. |
| `backend/routes/orderRoutes.js` | Registers protected order creation and lookup routes. |
| `backend/controllers/orderController.js` | Creates price-snapshotted pending orders and limits lookups to the signed-in user. |
| `backend/routes/chatRoutes.js` | Registers rate-limited `POST /api/chat`. |
| `backend/controllers/chatController.js` | Validates chat history and sends it to Gemini using the server-side API key. |
| `backend/routes/healthRoutes.js` | Registers `GET /api/health`. |
| `backend/controllers/healthController.js` | Checks API/database readiness. |
| `backend/data/.gitkeep` | Keeps the future backend data directory in the project structure. |

## Install

From the project root:

```bash
cd frontend
npm install
cd ../backend
npm install
```

## Run the frontend

In one terminal:

```bash
cd frontend
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. Requests beginning with `/api` are proxied to the backend on port 5000.

## Run the backend

In a second terminal:

```bash
cd backend
npm run dev
```

The API listens on port 5000 by default. Set `PORT` in a local `.env` file to override the port. Check the server with:

```text
GET http://localhost:5000/api/health
```

Expected response when Neon is configured and reachable:

```json
{ "status": "ok", "service": "techmantra-api", "database": "connected" }
```

Use `npm start` in `backend/` to run the server without Node's watch mode. Use `npm run build` in `frontend/` to create a production build.

## Deploy the frontend to Vercel

The Vite frontend is a static build, so Vercel serves it through its own hosting network; there is no frontend port to configure. In the Vercel project settings, set:

- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

The `/login` and `/profile` client-side routes are covered by `frontend/vercel.json`. Deploy the Express backend separately, then add a Vercel environment variable named `VITE_API_URL` whose value is the backend's public origin (for example, `https://api.example.com`, without a trailing path). This lets login, orders, and Techbuddy reach the API. The Vite proxy to `http://localhost:5000` is for local development only. If running the backend on a host that assigns a port, the backend already listens on `process.env.PORT` and falls back to `5000` locally. Redeploy after setting or changing the Vercel environment variable.

## Configure Neon and database

1. Create a PostgreSQL project in [Neon](https://neon.tech/).
2. Copy the connection string from the Neon dashboard.
3. Copy the environment template:

```powershell
cd backend
Copy-Item .env.example .env
```

In `backend/.env`, set `DATABASE_URL` to the Neon connection string (including `?sslmode=require`) and replace `JWT_SECRET` with a randomly generated secret of at least 32 characters. Keep `.env` private and never commit credentials.

Run the schema and seed the sample courses:

```bash
npm run db:setup
```

The command is safe to rerun: tables and indexes use `IF NOT EXISTS`, and sample products are inserted only when their slugs do not already exist. The seed includes example prices for development. Update product prices before accepting real orders.

## Backend API

All responses are JSON. Prices use integer paise (`49900` means ₹499.00). Registration and login return an access token; send it as `Authorization: Bearer <token>` on protected endpoints. The frontend keeps the token in browser session storage, shows a Profile link when signed in, and clears the token when the user signs out. The profile uses `/api/auth/me` for account details and `/api/orders` for the signed-in user's order and product snapshots.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and database readiness. |
| `POST` | `/api/auth/register` | Public | Create an account with `{ "name", "email", "password" }`. |
| `POST` | `/api/auth/login` | Public | Sign in with `{ "email", "password" }`. |
| `GET` | `/api/auth/me` | Bearer token | Return the current account. |
| `GET` | `/api/products` | Public | List active products. |
| `GET` | `/api/products/:id` | Public | Read one active product. |
| `POST` | `/api/orders` | Bearer token | Create a pending order with `{ "items": [{ "productId", "quantity" }] }`. |
| `GET` | `/api/orders` | Bearer token | List only the signed-in user's orders. |
| `GET` | `/api/orders/:id` | Bearer token | Read an order belonging to the signed-in user. |
| `GET` | `/api/admin/me` | Admin bearer token | Return the separate administrator profile. |
| `GET` | `/api/admin/products` | Admin bearer token | List active and archived products. |
| `POST` | `/api/admin/products` | Admin bearer token | Create a product with `{ "slug", "name", "description", "pricePaise" }`. |
| `PATCH` | `/api/admin/products/:id` | Admin bearer token | Update product fields or archive/restore with `{ "active": false }`. |
| `GET` | `/api/admin/orders` | Admin bearer token | Paginated view of all user orders; supports `limit` and `offset`. |
| `GET` | `/api/admin/orders/:id` | Admin bearer token | View any order and its customer. |
| `POST` | `/api/chat` | Public, rate-limited | Send messages to Techbuddy. |

Passwords are hashed before storage. Order totals are calculated from current database prices on the server and item names/prices are snapshotted at order time. Order status starts as `pending`; no payment details are stored and there is no payment provider or endpoint to mark orders paid yet. Only admins can create, edit, archive, or restore catalog products, and only admins can view all customers' orders.

### Promote a user to admin

Public registration always creates a regular `user`; it never accepts a requested role. After the user registers, promote them manually in the Neon SQL editor:

```sql
UPDATE users
SET role = 'admin'
WHERE email = LOWER('admin@example.com');
```

Admin authorization checks the role in PostgreSQL for each request, so changing a user's role takes effect immediately. Sign in normally and use the issued bearer token with `/api/admin/*`.

## Configure Techbuddy

Techbuddy sends chat requests through the backend to Google's Gemini API. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey), then create `backend/.env` from the example:

```powershell
cd backend
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` in `backend/.env`. The default model is `gemini-3.8-flash`; override it with `GEMINI_MODEL` if needed. Never put the key in frontend code or commit the `.env` file. Chat requests are limited to 15 per IP per 15 minutes. Techbuddy is not available until a valid key is configured.

The chat endpoint is `POST /api/chat` and accepts a `messages` array containing alternating `user` and `assistant` messages. The server validates message sizes and sends no more than 20 messages per request.

## Setup commands

The Vite scaffolding command initializes the frontend. The project manifests declare React, React DOM, Lucide React, Vite, the React plugin, Tailwind CSS v4 and its Vite plugin, plus Express, CORS, dotenv, the Google GenAI SDK, Express rate limiting, PostgreSQL, bcryptjs, and jsonwebtoken for the API. `npm install` resolves each manifest's dependencies and creates its lockfile:

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
cd ../backend
npm install
```

`npm run dev` starts Vite with hot reload in `frontend/`; `npm run build` creates the optimized production frontend in `frontend/dist/`; `npm run preview` serves that build locally. In `backend/`, `npm run dev` starts Node's watch mode and `npm start` starts the API without watch mode.

`frontend/vite.config.js` connects the React and Tailwind Vite plugins and proxies API requests. `frontend/src/index.css` loads Tailwind with its v4 CSS import. The Express server loads environment variables, enables CORS and JSON request parsing, and mounts health, chat, auth, product, order, and admin routes.

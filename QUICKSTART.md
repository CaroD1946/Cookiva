# Getting Started with CaroD Kitchen

This guide walks you through setting up the complete platform locally.

## Prerequisites

- **Node.js 18+** (LTS recommended)
- **PostgreSQL 14+** OR **Docker** (for containerized database)
- **Git** (optional, for version control)

Verify installations:
```bash
node --version    # v18.0.0 or higher
npm --version     # 8.0.0 or higher
psql --version    # psql (PostgreSQL) 14+
```

## Installation

### 1. Clone or download the project

```bash
cd cook_AI
```

### 2. Install dependencies

```bash
npm run setup
```

This runs `npm install` in both `server/` and `client/` directories and generates the Prisma client.

### 3. Set up environment files

Copy the example configs:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` and fill in the required variables:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://carod:carod@localhost:5432/carod_kitchen?schema=public
JWT_SECRET=<generate-a-random-string-at-least-32-characters>
CLIENT_ORIGIN=http://localhost:5173
```

To generate a safe JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Start PostgreSQL

**Option A: Using Docker (recommended)**

```bash
npm run db:up
```

Wait for the database to be ready. Check logs:
```bash
docker compose logs db
```

Look for: `database system is ready to accept connections`

**Option B: Manual PostgreSQL**

If you have PostgreSQL installed locally, ensure it's running and update `DATABASE_URL` in `server/.env` to match your setup.

### 5. Create database schema

```bash
npm run db:migrate
```

This creates all tables based on the Prisma schema. You'll see output like:

```
✔ Your database is now in sync with your schema. No migration needed

Running generate

> PrismaClient was in '@prisma/client' package
```

### 6. Seed initial data

```bash
npm run db:seed
```

This creates:
- 8 recipe categories
- 10 cuisines
- 1 admin user (email: `admin@carod.local`, password: `123456`)
- 4 article categories
- 4 sample recipes

Output:
```
🌱 Seeding database...

[Categories]
  ✓ Created 8 categories
[Cuisines]
  ✓ Created 10 cuisines
[Demo Admin User]
  ✓ Created demo admin (email: admin@carod.local, password: 123456)
[Article Categories]
  ✓ Created 4 article categories
[Sample Recipes]
  ✓ Created 4 sample recipes

✅ Seed complete!
```

### 7. Start development servers

```bash
npm run dev
```

You'll see both servers start:

```
[api] 🍳 CaroD Kitchen API running at http://localhost:4000
✓ compiled successfully (123 modules)
[vite] ➜  local:   http://localhost:5173/
```

### 8. Open in browser

Navigate to **http://localhost:5173**

## First Steps

### Browse recipes

Click **"Công thức"** in the header to see the 4 sample recipes.

### Create an account

Click **"Đăng ký"** and create a new user account.

### Login as admin

To test admin features, login with:
- Email: `admin@carod.local`
- Password: `123456`

### Submit a recipe

After creating a user account, go to **"Gửi công thức"** to submit a new recipe.

The recipe will be marked as `PENDING` and needs admin approval to appear publicly.

### Approve recipes (as admin)

> API endpoints exist but no admin UI dashboard built yet. Use the recipe submission form first to create pending recipes.

## Common Tasks

### Stop development servers

Press `Ctrl+C` in your terminal.

### Reset database

To start fresh:

```bash
npm run db:reset
```

⚠️ **This deletes all data.** Then run `npm run db:seed` to re-populate.

### View database contents

```bash
npm run db:studio
```

Opens Prisma Studio GUI at http://localhost:5555 where you can browse and edit data directly.

### Add more sample recipes

Edit `server/prisma/recipes-data.ts` with additional recipes. Then extend `server/prisma/seed.ts` to import and insert them.

Then reset and re-seed:

```bash
npm run db:reset
npm run db:seed
```

### Rebuild TypeScript

If you encounter type errors:

```bash
npm run typecheck
```

## Troubleshooting

### Error: `connect ECONNREFUSED 127.0.0.1:5432`

PostgreSQL is not running.

**If using Docker:**
```bash
docker compose up -d db
docker compose logs db    # Check status
```

**If using local PostgreSQL:**
```bash
pg_isready    # Check if running
# If not, start your database service
```

### Error: `P1001: Can't reach database server`

Check `DATABASE_URL` in `server/.env` matches your setup.

Test connection:
```bash
psql $DATABASE_URL -c "SELECT 1"
```

### Error: `jwt malformed` in browser console

This is normal on first load. Browser clears the JWT cookie when you logout. Just login again.

### Port 5173 or 4000 already in use

Change the port in `client/vite.config.ts` or `server/src/index.ts`, or kill the process using the port:

```bash
# macOS/Linux
lsof -i :5173
kill -9 <PID>

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Frontend can't reach API

Verify API is running on `http://localhost:4000` and check for CORS errors in browser console.

The Vite dev server proxies `/api` requests to the backend automatically (configured in `client/vite.config.ts`).

### Seed fails with unique constraint error

Database already has seeded data. Run `npm run db:reset` first.

## What's Next

### Add more recipes

- Use the submit recipe form (easier for testing)
- Or extend `server/prisma/recipes-data.ts` and re-seed

### Build admin dashboard UI

The API endpoints are ready:
- `GET /admin/recipes/pending`
- `POST /admin/recipes/:recipeId/approve`
- `POST /admin/recipes/:recipeId/reject`

Create React pages for these endpoints.

### Configure Cloudinary for image uploads

1. Sign up at https://cloudinary.com
2. Get API credentials from dashboard
3. Set in `server/.env`:
   ```env
   CLOUDINARY_CLOUD_NAME=your-cloud
   CLOUDINARY_API_KEY=your-key
   CLOUDINARY_API_SECRET=your-secret
   ```
4. Recipe submission uploads now go to Cloudinary instead of local disk

### Deploy to production

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full instructions.

---

Happy cooking! 🍳

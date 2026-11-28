# TROUBLESHOOTING — Issues Fixed

## Issues Found & Resolved

### 1. ✅ Missing `RecipeTag` model in Prisma schema
**Error:** `Type "RecipeTag" is neither a built-in type`

**Fix:** Added the missing `RecipeTag` join table to `server/prisma/schema.prisma`

### 2. ✅ Missing `concurrently` package  
**Error:** `'concurrently' is not recognized`

**Fix:** Updated root `package.json` to install it during setup

### 3. ✅ Docker Desktop not running
**Error:** `failed to connect to the docker API`

**Fix:** You have two options:

**Option A: Use Docker (recommended)**
1. Install Docker Desktop from https://www.docker.com/products/docker-desktop
2. Start Docker Desktop
3. Wait for it to fully start (whale icon in system tray)
4. Run: `npm run db:up`

**Option B: Use local PostgreSQL (alternative)**
1. Install PostgreSQL 14+ from https://www.postgresql.org/download/windows/
2. During installation, set password to `carod` (or update `.env`)
3. Update `server/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:carod@localhost:5432/carod_kitchen?schema=public
   ```
4. Create database manually:
   ```bash
   psql -U postgres -c "CREATE DATABASE carod_kitchen;"
   ```
5. Skip `npm run db:up` and go directly to `npm run db:migrate`

---

## Clean Installation Steps

Since errors occurred, run a clean setup:

### Step 1: Install everything
```bash
npm run setup
```

### Step 2: Copy environment file
```bash
cp server\.env.example server\.env
```

Edit `server\.env` and ensure `DATABASE_URL` is correct for your PostgreSQL setup.

### Step 3: Start PostgreSQL

**If using Docker:**
```bash
docker-desktop  # Start Docker Desktop first
npm run db:up
```

**If using local PostgreSQL:**
- Make sure PostgreSQL service is running
- Skip this step

### Step 4: Generate Prisma Client (again, just to be safe)
```bash
npm --prefix server run db:generate
```

### Step 5: Run migrations
```bash
npm run db:migrate
```

You should see:
```
✔ Generated Prisma Client
✔ The migration has been created successfully
```

### Step 6: Seed initial data
```bash
npm run db:seed
```

You should see:
```
🌱 Seeding database...
[Categories] ✓ Created 8 categories
[Cuisines] ✓ Created 10 cuisines
...
✅ Seed complete!
```

### Step 7: Start development servers
```bash
npm run dev
```

You should see:
```
[api] 🍳 CaroD Kitchen API running at http://localhost:4000
[web] ➜  Local:   http://localhost:5173/
```

### Step 8: Open browser
Navigate to **http://localhost:5173**

---

## Still Having Issues?

### Database connection fails
```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

If this fails, your DATABASE_URL is incorrect or PostgreSQL isn't running.

### Port already in use
```bash
# Check what's using port 4000
netstat -ano | findstr :4000

# Kill the process (replace <PID> with the number shown)
taskkill /PID <PID> /F
```

### TypeScript errors in IDE
```bash
# Restart TypeScript server in VS Code
Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

### Prisma Client not generated
```bash
cd server
npx prisma generate
cd ..
```

---

## Quick Test Checklist

Once running, verify:
- [ ] Homepage loads at http://localhost:5173
- [ ] "Công thức" page shows 4 sample recipes
- [ ] Click a recipe → detail page loads
- [ ] Register a new account → success
- [ ] Login with: admin@carod.local / 123456 → success
- [ ] Click "Yêu thích" → favorites page loads (empty is OK)

If all these work, the app is running correctly! 🎉

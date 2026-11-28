# CaroD Kitchen — Professional Recipe Discovery Platform

A modern, production-ready online recipe library and cooking discovery platform in Vietnamese. Browse thousands of recipes, save favorites, submit your own, and discover dishes based on available ingredients.

## 🚀 Features

- **Recipe Discovery** — Search & filter by cuisine, category, difficulty, cooking time, dietary preferences
- **Ingredient-based Finder** — Find recipes using ingredients you have on hand
- **Recipe Details** — Full instructions, ingredient calculations, nutrition info, cooking tips
- **User Accounts** — Register, login, manage favorites, create collections
- **Recipe Submissions** — Submit recipes for community review (admin moderation)
- **Reviews & Ratings** — Rate recipes and read community feedback
- **Responsive Design** — Optimized for desktop, tablet, and mobile
- **Admin Dashboard** — Manage recipes, categories, users, and moderation

## 📋 Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (fast build tool)
- Tailwind CSS (utility-first styling)
- React Router (client-side navigation)
- Lucide Icons

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL (database)
- Prisma ORM
- JWT + cookie-based authentication

**Infrastructure:**
- Docker Compose (for local database)
- Zod (schema validation)

## 🛠️ Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)

### Installation

1. **Clone and install dependencies:**

```bash
cd cook_AI
npm run setup
```

2. **Copy environment files:**

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. **Start PostgreSQL** (if using Docker):

```bash
npm run db:up
```

Wait for the database to be ready (check logs).

4. **Run migrations and seed:**

```bash
npm run db:migrate    # Creates tables
npm run db:seed       # Populates initial data
```

5. **Start development servers:**

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

### Demo Admin Account

- **Email:** `admin@carod.local`
- **Password:** `123456`

Use this to login and access admin features.

## 📁 Project Structure

```
cook_AI/
├── server/                    # Express backend
│   ├── src/
│   │   ├── index.ts          # Main entry point
│   │   ├── db.ts             # Prisma client
│   │   ├── env.ts            # Environment config
│   │   ├── lib/              # Utilities (auth, validation, serialization)
│   │   ├── middleware/       # Express middleware
│   │   └── routes/           # API endpoints
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.ts           # Seeding script
│   └── package.json
│
├── client/                    # React frontend
│   ├── src/
│   │   ├── main.tsx          # Entry point
│   │   ├── App.tsx           # Root component & routing
│   │   ├── lib/              # Utilities (API, auth, types)
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   └── index.css         # Tailwind + custom styles
│   ├── index.html            # HTML template
│   └── package.json
│
└── docker-compose.yml        # PostgreSQL setup
```

## 🔑 API Endpoints

### Authentication
- `POST /auth/register` — Create new account
- `POST /auth/login` — Login
- `POST /auth/logout` — Logout
- `GET /auth/me` — Get current user
- `PATCH /auth/profile` — Update profile
- `POST /auth/change-password` — Change password

### Recipes
- `GET /recipes/browse` — List recipes with filters
- `GET /recipes/:slug` — Get recipe details
- `POST /recipes` — Submit new recipe (authenticated)
- `POST /recipes/:recipeId/favorite` — Save to favorites
- `DELETE /recipes/:recipeId/favorite` — Remove from favorites
- `POST /recipes/:recipeId/review` — Submit review
- `GET /recipes/match-ingredients` — Find recipes by ingredients

### Users
- `GET /users/:id/profile` — Get user profile
- `GET /users/me/favorites` — Get user's favorite recipes
- `GET /users/me/collections` — Get user's collections
- `POST /users/me/collections` — Create collection
- `GET /users/me/submitted` — Get user's submitted recipes

### Admin
- `GET /admin/recipes/pending` — List pending submissions
- `POST /admin/recipes/:recipeId/approve` — Approve recipe
- `POST /admin/recipes/:recipeId/reject` — Reject recipe
- `GET /admin/stats` — Platform statistics

### Other
- `GET /categories` — List all categories
- `GET /categories/:slug/recipes` — Get recipes in category
- `GET /articles` — List articles
- `GET /articles/:slug` — Get article
- `POST /newsletter/subscribe` — Subscribe to newsletter

## 🗄️ Database Schema

**Key entities:**
- `User` — Platform users (roles: USER, ADMIN)
- `Recipe` — Recipes with full details and metadata
- `RecipeIngredient` — Ingredients with quantities
- `RecipeStep` — Cooking instructions
- `Review` — User reviews and ratings
- `Favorite` — Saved recipes
- `Collection` — User recipe collections
- `Category` — Recipe categories (Vietnamese food, desserts, etc.)
- `Cuisine` — Cuisine types (Vietnamese, Thai, Italian, etc.)
- `Article` — Editorial content (tips, guides)

## 🔐 Security

- Password hashing with bcryptjs (salt rounds: 12)
- JWT authentication with 7-day expiry
- CSRF protection (double-submit cookies)
- Rate limiting on auth endpoints (20 attempts / 15 min)
- Input validation with Zod schemas
- SQL injection prevention via Prisma
- XSS protection via React + CSP headers
- CORS configured for frontend origin
- Secure cookie flags (HttpOnly, SameSite)

## 🌍 Internationalization

**Current:** Vietnamese (vi-VN)

**Ready for expansion:**
- All strings use Vietnamese language directly (not i18n keys)
- To add another language: extract strings to i18n file, integrate react-i18next
- Database supports multiple cuisines and categories

## 📱 Responsive Design

- **Desktop** (1024px+) — Multi-column grids, full sidebar filters
- **Tablet** (768px) — 2-column grids, collapsible navigation
- **Mobile** (< 768px) — Single-column layout, hamburger menu, stacked filters

## 🧪 Testing

Run the development server and manually test:
- User registration & login
- Recipe browsing and filtering
- Recipe detail page with ingredient scaling
- Save/unsave favorites
- Submit a recipe
- Admin approval workflow

## 🚢 Production Deployment

### Environment Variables (server/.env)

```
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://user:pass@host/dbname?schema=public
JWT_SECRET=<generate-with-crypto.randomBytes(48).toString('hex')>
CLIENT_ORIGIN=https://yoursite.com
COOKIE_SECURE=true
```

### Build

```bash
npm run build              # Builds client
npm --prefix server build  # Compiles server
```

### Run

```bash
NODE_ENV=production npm --prefix server start
# Serve static client/dist files via reverse proxy (nginx/Caddy)
```

## 📝 Sample Data

The seed script (`server/prisma/seed.ts`) creates:
- 8 recipe categories
- 10 cuisines
- 1 admin user (admin@carod.local / 123456)
- 4 article categories

To populate with sample recipes, extend `seed.ts` with recipe records or use the recipe submission form.

## 🐛 Troubleshooting

**Database connection fails:**
- Ensure PostgreSQL is running: `docker compose logs db`
- Check DATABASE_URL in `.env`

**Frontend can't reach API:**
- Verify API is running on http://localhost:4000
- Check Vite proxy config in `client/vite.config.ts`
- Look for CORS errors in browser console

**Seed fails:**
- Drop and recreate: `npm run db:reset`
- Check Prisma logs: `npm --prefix server run db:seed`

## 📄 License

MIT

## 👥 Contributing

Contributions welcome. Please follow existing code style and add tests for new features.

---

**Built with ❤️ for food lovers everywhere.**

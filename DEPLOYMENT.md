# CaroD Kitchen — Production Deployment Guide

## Pre-Deployment Checklist

Before deploying to production, complete these steps:

### Security

- [ ] Generate a strong `JWT_SECRET`:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
  Store securely (never commit to git).

- [ ] Set `NODE_ENV=production` and `COOKIE_SECURE=true` in production `.env`
- [ ] Update `CLIENT_ORIGIN` to your actual domain
- [ ] Enable HTTPS/SSL (reverse proxy enforces this)
- [ ] Set strong database password (not `carod`)
- [ ] Rotate all default credentials

### Database

- [ ] Use managed PostgreSQL service (AWS RDS, DigitalOcean, etc.)
- [ ] Enable automated backups (daily minimum)
- [ ] Configure secure password and network access
- [ ] Test connection from app servers
- [ ] Run migrations: `npm run db:migrate`

### Application

- [ ] Run full test suite (or manual tests of core flows)
- [ ] Build frontend: `npm run build`
- [ ] Verify no console errors in production build
- [ ] Check API health: `curl https://yourdomain.com/api/health`

### Infrastructure

- [ ] Set up reverse proxy (nginx/Caddy) with SSL
- [ ] Configure CORS for your domain
- [ ] Enable rate limiting
- [ ] Set up logging and monitoring
- [ ] Configure email service (SendGrid/Resend) if using newsletters

---

## Deployment Options

### Option 1: Traditional VPS (Recommended for Full Control)

**Provider:** DigitalOcean, AWS EC2, Linode, etc.

**Steps:**

1. **Provision server:**
   - Ubuntu 22.04 LTS recommended
   - 2GB RAM minimum, 2 CPU cores
   - 20GB SSD storage

2. **Install dependencies:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs postgresql-client nginx certbot python3-certbot-nginx
   ```

3. **Clone repository:**
   ```bash
   cd /var/www
   git clone https://github.com/yourname/carod-kitchen.git
   cd carod-kitchen
   npm run setup
   ```

4. **Configure environment:**
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env with production values
   ```

5. **Build frontend:**
   ```bash
   npm run build
   ```

6. **Start backend with process manager:**
   ```bash
   npm install -g pm2
   pm2 start "npm --prefix server start" --name carod-api
   pm2 save
   pm2 startup
   ```

7. **Configure nginx:**
   ```nginx
   server {
       server_name yourdomain.com;
       
       # Serve frontend
       location / {
           root /var/www/carod-kitchen/client/dist;
           try_files $uri $uri/ /index.html;
       }
       
       # Proxy API
       location /api {
           proxy_pass http://localhost:4000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
       
       listen 80;
   }
   ```

8. **Enable SSL:**
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

9. **Restart services:**
   ```bash
   sudo systemctl restart nginx
   ```

### Option 2: Docker Deployment (AWS ECS, Google Cloud Run, etc.)

**Dockerfile (server):**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY server/package*.json ./
RUN npm ci --only=production

COPY server/src ./src
COPY server/prisma ./prisma

RUN npm run db:generate

EXPOSE 4000

CMD ["npm", "start"]
```

**Dockerfile (frontend):**

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY client/package*.json ./
RUN npm ci

COPY client/src ./src
COPY client/index.html vite.config.ts tsconfig.json ./
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**docker-compose.yml (production):**

```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: carod_kitchen
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  api:
    build: ./server
    environment:
      DATABASE_URL: postgresql://postgres:${DB_PASSWORD}@db:5432/carod_kitchen
      NODE_ENV: production
      JWT_SECRET: ${JWT_SECRET}
      CLIENT_ORIGIN: https://yourdomain.com
      COOKIE_SECURE: "true"
    ports:
      - "4000:4000"
    depends_on:
      - db

  web:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - api

volumes:
  postgres_data:
```

Deploy with:
```bash
docker compose -f docker-compose.yml up -d
```

### Option 3: Vercel / Netlify (Frontend only, API elsewhere)

**Frontend to Vercel:**

1. Push to GitHub
2. Connect repo to Vercel
3. Set build command: `npm run build`
4. Set output directory: `client/dist`

**API to Render.com:**

1. Connect GitHub repo
2. Set build command: `npm --prefix server install`
3. Set start command: `npm --prefix server start`
4. Add environment variables

---

## Environment Variables

**Production `server/.env`:**

```env
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://dbuser:dbpass@db-host:5432/carod_kitchen?schema=public&sslmode=require
JWT_SECRET=<your-generated-secret>
CLIENT_ORIGIN=https://yourdomain.com
COOKIE_SECURE=true
MAX_UPLOAD_MB=10
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
```

Never commit `.env` files. Use environment variable management:
- **AWS:** Systems Manager Parameter Store or Secrets Manager
- **Heroku:** Config Vars
- **DigitalOcean App Platform:** Environment variables
- **Docker:** `.env.production` (gitignored) or Docker secrets

---

## Monitoring & Logging

### Application Logs

**Using PM2:**
```bash
pm2 logs carod-api
pm2 monit
```

**Using Docker:**
```bash
docker compose logs -f api
```

### Error Tracking

Integrate Sentry:

```bash
npm install @sentry/node @sentry/tracing
```

In `server/src/index.ts`:
```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

app.use(Sentry.Handlers.requestHandler());
// ... routes ...
app.use(Sentry.Handlers.errorHandler());
```

### Performance Monitoring

Use tools like:
- **New Relic** (comprehensive APM)
- **Datadog** (infrastructure + APM)
- **CloudWatch** (AWS native)
- **Grafana** (open source dashboards)

---

## Backup & Recovery

### Database Backups

**Automated (AWS RDS):**
- Automatic backups enabled (default 7-day retention)
- Create manual snapshots before major changes

**Manual (PostgreSQL):**
```bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Code & Configuration

- Store secrets in a vault (AWS Secrets Manager, HashiCorp Vault)
- Keep `.env.production` in secure location (never in git)
- Backup database credentials separately
- Document recovery procedures

---

## Performance Optimization

### Database

- Index high-query fields (already done in schema)
- Enable query logging to identify slow queries:
  ```sql
  ALTER SYSTEM SET log_min_duration_statement = 1000;
  SELECT pg_reload_conf();
  ```

### API

- Enable gzip compression (Helmet does this)
- Set cache headers on static assets
- Use CDN for recipe images (Cloudinary or CloudFront)

### Frontend

- Build with `npm run build` (minifies, optimizes)
- Serve with gzip/brotli compression
- Enable browser caching on static assets

### Nginx config for performance:

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
gzip_vary on;

# Cache static assets
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

## Troubleshooting Production

### High CPU/Memory Usage

- Check slow queries: `EXPLAIN ANALYZE <query>`
- Monitor with `htop` or CloudWatch
- Consider database query optimization or scaling

### Connection Timeouts

- Verify database credentials and network access
- Check firewall rules
- Increase connection pool if needed

### API Rate Limiting Issues

Adjust in `server/src/middleware/rateLimit.ts`:
```typescript
apiLimiter: 600 requests/minute  // Increase if needed
```

### SSL Certificate Errors

```bash
# Renew Let's Encrypt certs
sudo certbot renew --force-renewal
```

---

## Rollback Procedures

If deployment goes wrong:

1. **Keep previous build:**
   ```bash
   git tag release-v1
   npm run build
   git tag release-v1-build
   ```

2. **Revert to previous:**
   ```bash
   git checkout release-v1
   npm run build
   pm2 restart carod-api
   ```

3. **Database migration rollback:**
   ```bash
   npm run db:migrate:resolve
   # Manual fix if needed
   ```

---

## Support

For deployment issues, check:
- Logs: `pm2 logs` or `docker compose logs`
- Health check: `curl https://yourdomain.com/api/health`
- Database: `psql $DATABASE_URL -c "SELECT 1"`
- DNS: `nslookup yourdomain.com`

Good luck! 🚀

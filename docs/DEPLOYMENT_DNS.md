# Deployment, CI/CD, and Domain & DNS Management

## 1. Deploy Backend on Render (`render.yaml`)
1. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (or **Web Service**).
2. Connect `https://github.com/Dharm1306/realestate.git` (`main` branch).
3. Render automatically reads `render.yaml` (`rootDir: server`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`).
4. Set the secret environment variables in Render:
   - `MONGODB_URI`: your MongoDB Atlas connection string
   - `CLIENT_ORIGIN`: your Vercel URL (e.g. `https://realestate.vercel.app`)
   - `COOKIE_SAME_SITE`: `none` (already set in `render.yaml` for cross-origin Vercel <-> Render cookies)

## 2. Deploy Frontend on Vercel (`client/vercel.json`)
1. Go to [Vercel Dashboard](https://vercel.com/new) -> **Import Git Repository** -> `Dharm1306/realestate`.
2. Set **Root Directory** to `client`.
3. Add Environment Variable:
   - `VITE_API_URL`: your Render backend URL (e.g. `https://find-realestate-api.onrender.com`, no trailing slash)
4. Click **Deploy**. `client/vercel.json` handles SPA route rewrites, security headers, and `/assets/` immutable caching.

## 3. CI/CD Pipeline (`.github/workflows/ci-cd.yml`)
Every push and pull request to `main` automatically runs:
1. `npm --prefix server ci` & `npm --prefix server test` (security, CSRF, RBAC, webhooks, validation).
2. `npm --prefix client ci` & `npm --prefix client run build` (code-split Vite production bundle).

## 2. Containerized Deployment (`Dockerfile` & `docker-compose.yml`)
```bash
docker compose up --build -d
```

## 3. Domain & DNS Management
Configure the following DNS records with your registrar / Cloudflare:

| Type | Name | Value | Purpose |
|------|------|-------|---------|
| `A` / `AAAA` | `@` | `<origin-server-ip>` | Root domain routing |
| `CNAME` | `www` | `findrealestate.com` | `www` subdomain alias |
| `CNAME` | `api` | `<backend-host>` | Dedicated API subdomain |
| `TXT` | `@` | `v=spf1 include:_spf.resend.com ~all` | Email SPF authentication |
| `TXT` | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:security@findrealestate.com` | Email DMARC policy |
| `CAA` | `@` | `0 issue "letsencrypt.org"` | Restrict TLS certificate issuance |

## 4. Cloud Media Upload Migration
To upload all local images (`client/public/assets/**`) and videos (`client/public/videos/**`) to Cloudinary and update MongoDB records:
```bash
npm --prefix server run upload:media
```

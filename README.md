# FIND Real Estate — Full-Stack MERN Application

A production-hardened MERN (MongoDB, Express, React, Node.js) real estate platform for buying, selling, and renting residential and commercial properties.

## Quick Start

### 1. Prerequisites
- Node.js 18+ (tested on Node 20+)
- MongoDB Atlas connection URI (or local MongoDB)

### 2. Environment Setup
Copy `server/.env.example` to `server/.env` and configure your values:
```bash
cp server/.env.example server/.env
```
Required variables:
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Strong random secret for signing JWT cookies
- `CLIENT_ORIGIN` — Comma-separated allowed origins (e.g. `http://localhost:5173`)

### 3. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 4. Run Development Servers
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm --prefix server run dev

# Terminal 2: Frontend Vite dev server (http://localhost:5173)
npm --prefix client run dev
```

### 5. Production Build & Tests
```bash
# Build frontend (code-split production bundle)
npm run build

# Run backend security & API test suite
npm test
```

## Project Standards & Documentation
- [Architecture & Scalability](docs/ARCHITECTURE.md)
- [Security & OWASP Top 10 Controls](docs/SECURITY.md)
- [Backup & Recovery Runbook](docs/BACKUP_RECOVERY.md)

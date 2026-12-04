# Prashikshan Server (Phase 3 scaffold)

Express.js backend for the Prashikshan Academia-Industry Interface Platform.

## Getting started

```bash
npm install
cp .env.example .env   # fill in real values
npm run dev
```

API base URL: `http://localhost:5000/api/v1`
Health check: `GET /api/v1/health`

## Folder structure

```
src/
├── config/        # env, db, logger, cloudinary
├── modules/       # one folder per feature module (routes/controller/service)
│   └── auth/      # wired end-to-end as the reference pattern
├── middlewares/   # auth, rbac, tenantScope, security, rateLimiter, errorHandler, notFound
├── models/
│   └── plugins/   # softDelete.plugin.js — shared timestamps/audit/soft-delete
├── shared/        # ApiError, apiResponse, catchAsync, queryBuilder
├── events/        # internal event bus (populated as modules need it)
├── jobs/          # cron jobs / queues
├── sockets/        # Socket.io connection + auth hook (handlers land in Phase 17)
├── routes/index.js # aggregates all module routers under /api/v1
├── app.js          # Express app: security, parsing, logging, routes, error handling
└── server.js        # boot: connect DB, start HTTP + Socket.io server, graceful shutdown
```

## What's wired up in this phase

- MVC structure with a **module-per-feature** pattern (routes → controller → service)
- Centralized env config with fail-fast validation of required vars
- MongoDB connection via Mongoose
- Winston logger (console + file transports)
- Security: Helmet, CORS, mongo-sanitize, xss-clean, hpp
- Rate limiting: global limiter + stricter auth-route limiter
- Centralized error handling that normalizes Mongoose/JWT errors into a consistent JSON envelope
- API versioning under `/api/v1`
- Socket.io initialized and attached to the Express app (`req.app.get('io')`)
- `auth` module fully wired end-to-end (routes → controller → service) as the template every other module follows — business logic itself lands in Phase 5

## Next phase

Phase 4 builds the React + Vite frontend that consumes this API.

## Live industry projects

The authenticated `/api/v1/projects` module supports the project marketplace, student applications and reviews, team membership, status history, task boards, milestones, project files, GitHub summaries, and final evaluations. Workspace reads and writes are limited to the owner, an authorized company/college manager or mentor, and accepted team members; public project details omit workspace content.

Project uploads use Multer memory storage and Cloudinary authenticated delivery. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to enable uploads. File metadata and signed delivery URLs are returned only to project workspace members.

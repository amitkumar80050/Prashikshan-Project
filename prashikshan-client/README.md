# Prashikshan Client (Phase 4 scaffold)

React + Vite frontend for the Prashikshan Academia-Industry Interface Platform.

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5173`; API calls to `/api` are proxied to the backend at `http://localhost:5000` (see `vite.config.js`).

## Folder structure

```
src/
├── app/
│   ├── store.js         # Redux store
│   └── api/baseApi.js   # single RTK Query instance — modules inject endpoints into this
├── features/             # one folder per module, mirrors backend modules
│   └── auth/             # wired end-to-end as the reference pattern (slice + api + pages)
├── layouts/               # AuthLayout, DashboardLayout
├── routes/                 # AppRoutes, ProtectedRoute, RoleRoute, error pages
├── components/              # shared reusable UI: Button, DataTable, Modal, StatusBadge, DashboardCard, Sidebar, Topbar
├── hooks/                    # useAuth, etc.
├── services/                  # axiosInstance (interceptors for token refresh)
├── theme/                      # design tokens live in tailwind.config.js at project root
└── main.jsx / App.jsx
```

## Design tokens

Defined in `tailwind.config.js`:
- **ink** — primary brand scale (headers, nav, dark surfaces)
- **amber** — "opportunity" accent for CTAs, postings, highlights
- **teal** — "growth" accent for progress, success, certificates
- **paper** — light-mode background
- Type: `Space Grotesk` (display), `Inter` (body), `JetBrains Mono` (data/utility)

## What's wired up in this phase

- Vite + React 18, Tailwind CSS with the platform's design tokens
- Redux Toolkit store with RTK Query (`baseApi`) as the single source of server-state caching
- React Router with `ProtectedRoute` (auth gate) and `RoleRoute` (RBAC gate, mirrors the backend's `authorize()` middleware)
- Axios instance with automatic access-token attachment and refresh-token retry on 401
- `AuthLayout` (login/register) and `DashboardLayout` (sidebar + topbar shell, role-aware nav)
- Reusable components: `Button`, `DataTable` (pairs with the backend's paginated list endpoints), `Modal`, `StatusBadge`, `DashboardCard`
- `auth` module fully wired (slice, RTK Query endpoints, login/register pages) as the template for every other module
- Accessibility floor: visible keyboard focus ring, `prefers-reduced-motion` respected

## Next phase

Phase 5 builds out full authentication (JWT, refresh rotation, Google OAuth, email verification, OTP, forgot/reset password) on both the frontend and backend.

# Prashiskshan – Academia Industry Interface Platform
## Software Architecture Document (Phase 1)

---

## 1. System Overview

Prashiskshan is a multi-tenant SaaS platform connecting colleges, students, and industry for internships, placements, mentorship, and training. It must support many colleges (tenants) simultaneously, each with isolated data but shared platform services.

**Architecture style:** Modular monolith at launch, designed with clean service boundaries so individual modules can be extracted into microservices later without a rewrite ("microservice-ready monolith" / "majestic modular monolith").

**Core principles:**
- Multi-tenancy (college-scoped data isolation)
- Role-based access control (RBAC) with fine-grained permissions
- API-first (every feature exposed via REST/GraphQL so web, mobile, and future integrations share one backend)
- Event-driven internally (domain events decouple modules even inside the monolith)
- Stateless services behind a load balancer, horizontally scalable

---

## 2. User Roles & Permissions

### 2.1 Role Hierarchy

```
Super Admin (platform owner)
 └─ College Admin (per-institution owner)
     ├─ Placement Officer
     ├─ Trainer
     ├─ Mentor
     └─ Student
             ↑ becomes ↓
           Alumni

Company HR (external org owner)
 └─ Recruiter
```

### 2.2 Role Definitions & Permission Matrix

| Role | Scope | Key Permissions |
|---|---|---|
| **Super Admin** | Platform-wide | Manage all colleges/tenants, manage subscription plans, view platform analytics, manage global settings, impersonate any account for support, manage feature flags, audit logs, ban/suspend any entity |
| **College Admin** | Single college | Onboard/manage college profile, create Placement Officer/Trainer/Mentor accounts, approve student registrations, configure college-level policies, view college-wide reports, manage college branding |
| **Placement Officer** | Single college | Post/approve internship-placement drives, shortlist/manage student applications, coordinate with Company HR/Recruiters, generate placement reports, manage interview schedules |
| **Trainer** | Single college (assigned batches) | Create/manage training modules & courses, upload content, grade assessments, track student progress, issue certificates |
| **Mentor** | Single college (assigned students) | View assigned mentee profiles, log mentorship sessions, provide feedback/evaluation, approve internship logbooks/reports |
| **Student** | Self | Build profile/resume, browse & apply to internships/jobs, upload logbooks & reports, take assessments, message mentor, view certificates, request LOR |
| **Company HR** | Own company org | Manage company profile, post internship/job listings, create Recruiter sub-accounts, view applicant pipeline, manage offers |
| **Recruiter** | Assigned drives (under a Company HR) | View/shortlist applicants for assigned postings, schedule interviews, submit feedback, extend offers (if delegated) |
| **Alumni** | Self (post-graduation state) | Retain profile access, post job/referral opportunities, volunteer as mentor, participate in alumni network/events |

### 2.3 Permission Model

- Use **RBAC + resource-level scoping**: `permission = (role, action, resource, tenant_id)`.
- Permissions stored as a static capability list per role, with optional per-user overrides (e.g., a College Admin delegating limited Placement Officer rights to a Trainer).
- Every API request validated against: `is_authenticated → belongs_to_tenant → has_role_permission → owns_or_is_assigned_resource`.
- Recommended library approach: policy-based authorization (e.g., CASL-style or Open Policy Agent) rather than hardcoded `if role === 'admin'` checks scattered through code.

---

## 3. System Modules

1. **Identity & Access Module** – authentication (email/OTP/SSO), RBAC, multi-tenant user management, session/token handling.
2. **College/Tenant Management** – onboarding, subscription tier, branding, department/batch structure.
3. **Student Profile & Resume Builder** – academic records, skills, portfolio, auto-generated resume.
4. **Internship/Placement Marketplace** – job/internship postings, search & filter, applications, pipeline (applied → shortlisted → interview → offer).
5. **Company & Recruiter Management** – company verification, HR/recruiter accounts, posting quotas.
6. **Mentorship Module** – mentor-mentee assignment, session logging, feedback, evaluation rubrics.
7. **Training & Assessment Module** – course/content authoring, quizzes/assignments, auto-grading, certification.
8. **Logbook & Internship Tracking** – daily/weekly logbook submission, mentor approval workflow, completion reports.
9. **Interview & Scheduling Module** – calendar integration, slot booking, video-call links, reminders.
10. **Notification Module** – email/SMS/push/in-app notifications, templated triggers.
11. **Analytics & Reporting Module** – placement stats, dashboards per role, exportable reports (PDF/Excel).
12. **Alumni Network Module** – alumni directory, referral postings, event management.
13. **Document & Certificate Module** – certificate/LOR generation, digital signatures, verification links.
14. **Messaging/Chat Module** – student↔mentor, student↔recruiter threads.
15. **Audit & Compliance Module** – activity logs, data retention, GDPR/DPDP-style consent tracking.
16. **Payments/Subscription Module** (if SaaS-billed) – college subscription plans, invoicing.

---

## 4. Microservice-Ready Architecture

### 4.1 Logical Service Boundaries (extractable later)

```
┌─────────────────────────────────────────────────────────┐
│                     API Gateway / BFF                     │
│         (routing, rate limiting, auth verification)       │
└─────────────────────────────────────────────────────────┘
        │           │            │            │
 ┌──────▼───┐ ┌──────▼─────┐ ┌────▼──────┐ ┌───▼────────┐
 │ Identity │ │  College/   │ │  Placement │ │  Training  │
 │ Service  │ │  Tenant Svc │ │  Service   │ │  Service   │
 └──────────┘ └────────────┘ └───────────┘ └────────────┘
        │           │            │            │
 ┌──────▼───┐ ┌──────▼─────┐ ┌────▼──────┐ ┌───▼────────┐
 │ Mentorship│ │ Notification│ │ Analytics │ │  Document  │
 │  Service  │ │   Service   │ │  Service  │ │  Service   │
 └──────────┘ └────────────┘ └───────────┘ └────────────┘
        │
   ┌────▼─────┐
   │ Messaging │
   │  Service  │
   └──────────┘
```

### 4.2 Communication Patterns

- **Synchronous:** REST/GraphQL via API Gateway for client-facing requests.
- **Asynchronous:** message broker (RabbitMQ/Kafka) for domain events — e.g., `StudentApplied`, `OfferExtended`, `LogbookApproved` — consumed by Notification, Analytics, and Alumni services.
- **Shared nothing per service** at the data layer eventually; in the monolith phase, use separate schemas per module within one database to ease future extraction.

### 4.3 Data Strategy

- **Multi-tenancy pattern:** shared database, shared schema, with `tenant_id` (college_id) on every row + row-level security — cheapest to operate at MVP scale, migrate to schema-per-tenant or DB-per-tenant only if a large college demands isolation.
- Each module owns its own tables; cross-module access goes through service-layer functions, never direct cross-module SQL joins — this is what makes later extraction painless.

### 4.4 Infrastructure Building Blocks

| Concern | Recommended Approach |
|---|---|
| API Gateway | Kong / AWS API Gateway / NGINX |
| Auth | JWT access + refresh tokens, OAuth2 for SSO |
| Message Broker | RabbitMQ (simplicity) or Kafka (scale) |
| Cache | Redis (sessions, rate limits, hot reads) |
| File Storage | S3-compatible object storage (resumes, certificates, logos) |
| Search | Elasticsearch/OpenSearch for job/internship search |
| Observability | Structured logging + OpenTelemetry tracing + Prometheus/Grafana |
| CI/CD | Containerized services (Docker), orchestrated via Kubernetes or ECS when scaling out |

---

## 5. Folder Structure (Monorepo, Modular Monolith)

```
prashiskshan/
├── apps/
│   ├── web-portal/                 # Main React/Next.js frontend (role-based dashboards)
│   ├── mobile-app/                 # React Native / Flutter (student-focused)
│   └── admin-console/              # Super Admin / College Admin dedicated UI
│
├── services/
│   ├── api-gateway/
│   ├── identity-service/
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   ├── models/
│   │   │   ├── policies/           # RBAC rules
│   │   │   ├── middlewares/
│   │   │   ├── events/             # published/consumed domain events
│   │   │   └── validators/
│   │   ├── tests/
│   │   └── package.json
│   ├── tenant-service/
│   ├── placement-service/
│   ├── training-service/
│   ├── mentorship-service/
│   ├── notification-service/
│   ├── analytics-service/
│   ├── document-service/
│   └── messaging-service/
│
├── packages/                        # Shared internal libraries
│   ├── ui-components/               # Shared design system (buttons, tables, forms)
│   ├── auth-sdk/                    # Shared auth/permission helpers for all frontends
│   ├── api-client/                  # Typed API client generated from OpenAPI/GraphQL schema
│   ├── config/                      # Shared env/config loader
│   ├── logger/
│   └── validation-schemas/          # Shared Zod/Yup schemas (frontend + backend)
│
├── infra/
│   ├── docker/
│   ├── k8s/
│   ├── terraform/
│   └── ci-cd/
│
├── docs/
│   ├── architecture/
│   ├── api-specs/                   # OpenAPI/GraphQL schema files
│   └── adr/                         # Architecture Decision Records
│
└── scripts/                         # Setup, seed, migration scripts
```

Each service internally follows a **layered structure**: `controller → service (business logic) → repository (data access) → model`, keeping HTTP concerns out of business logic so it's portable if the transport layer changes.

---

## 6. Development Roadmap

**Phase 1 – Foundation (Weeks 1–3)**
Architecture finalization (this document), DB schema design, Identity & Tenant services, RBAC engine, CI/CD pipeline skeleton, design system setup.

**Phase 2 – Core MVP (Weeks 4–8)**
Student profile module, College Admin & Placement Officer dashboards, Internship/Placement marketplace (post/apply/shortlist), basic notifications.

**Phase 3 – Industry Side (Weeks 9–11)**
Company HR & Recruiter onboarding, job posting workflows, applicant pipeline, interview scheduling.

**Phase 4 – Academic Enrichment (Weeks 12–14)**
Mentorship module, Training & Assessment module, Logbook tracking, certificate generation.

**Phase 5 – Network & Insights (Weeks 15–16)**
Alumni module, Analytics/Reporting dashboards, Messaging module.

**Phase 6 – Hardening & Launch (Weeks 17–18)**
Security audit, load testing, multi-tenant isolation testing, accessibility pass, documentation, staged rollout.

**Post-launch:** extract highest-load modules (Placement, Notification) into standalone microservices as traffic demands.

---

## 7. Coding Standards & Naming Conventions

**General**
- Language: TypeScript across frontend and backend (type safety across the stack, shared validation schemas).
- Linting/formatting: ESLint + Prettier, enforced via pre-commit hooks (Husky) and CI gate.
- Commit convention: Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`).

**Naming**
- Files: `kebab-case.ts` (e.g., `placement-service.ts`)
- React components: `PascalCase` (e.g., `StudentDashboard.tsx`)
- Variables/functions: `camelCase`
- Constants/env keys: `UPPER_SNAKE_CASE`
- Database tables: `snake_case`, plural (e.g., `internship_applications`)
- Database columns: `snake_case`
- API routes: `kebab-case`, versioned (e.g., `/api/v1/internship-applications`)
- Domain events: `PascalCase` past-tense (e.g., `StudentApplied`, `OfferExtended`)

**Backend**
- One responsibility per service function; controllers stay thin (parse → call service → respond).
- All inputs validated at the boundary (schema validation before hitting business logic).
- No raw SQL string concatenation — use parameterized queries/ORM.
- Every mutating endpoint emits a domain event for auditability.

**Frontend**
- Feature-folder structure (group by domain feature, not by file type).
- Shared UI only in `packages/ui-components`; no duplicate button/table implementations per app.
- All role-specific views gated by a shared `<PermissionGate>` wrapper, never ad-hoc role checks in JSX.

**Testing**
- Unit tests for business logic (services/repositories).
- Integration tests per service API.
- E2E tests for critical cross-role flows (e.g., "student applies → recruiter shortlists → mentor approves logbook → certificate issued").
- Minimum coverage gate enforced in CI (e.g., 80% on service layer).

---

## 8. Reusable Components (Cross-cutting)

- **`<PermissionGate>`** – renders children only if current user has required permission.
- **Data table component** – sortable/filterable, used across all admin/report views.
- **Form builder** – schema-driven forms (shared Zod schema → auto-generated form + validation).
- **File uploader** – reusable for resumes, logbooks, certificates, company logos, with pluggable storage backend.
- **Notification bell/center** – shared across all portals.
- **Status pipeline/kanban component** – reused for application pipeline, drive stages, task tracking.
- **Audit trail viewer** – reusable read-only component for any auditable entity.
- **Role-aware dashboard shell** – single layout component that renders different widgets based on role config, avoiding a separate dashboard codebase per role.

---

## 9. Best Practices

- **Tenant isolation first:** every query/service call must be tenant-scoped by default; make cross-tenant access require an explicit, logged override (Super Admin only).
- **Least privilege by default:** new roles/permissions start with zero access; grant explicitly.
- **API contract-first:** define OpenAPI/GraphQL schema before implementation; generate typed clients to prevent frontend/backend drift.
- **Event-driven decoupling internally:** even in the monolith, modules communicate via an internal event bus, not direct imports of each other's internals — this is the single biggest factor in making later microservice extraction low-risk.
- **Idempotent, versioned APIs** to support safe retries and backward-compatible mobile app rollouts.
- **Observability from day one:** structured logs with `tenant_id`/`request_id`, so any issue can be traced per college.
- **Feature flags** for gradual rollout of new modules per college (e.g., pilot Alumni module with 2 colleges first).
- **Data privacy by design:** student PII encrypted at rest, access logged, consent captured for data sharing with Company HR.
- **Document everything as ADRs** (Architecture Decision Records) so future extraction/refactor decisions have context.

---

*This document is the baseline for Phase 2 (Database Schema Design) and Phase 3 (API Specification). No implementation code has been generated per scope.*

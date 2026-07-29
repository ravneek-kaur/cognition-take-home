# KYC User Management Dashboard

An internal dashboard for reviewing customer KYC. Customers (`User`) are queued as review `Case`s, internal staff (`ReviewStaff`) approve or reject them, and every decision is appended to an `AuditLog`.

Built with Next.js 15 (App Router) + React 19 + TypeScript, Prisma 6 over SQLite, and CSS Modules.

![Case queue](docs/case-queue.png)

## Getting started

```bash
npm install
cp .env.example .env      # DATABASE_URL="file:./dev.db"
npx prisma migrate dev    # creates the SQLite DB, then seeds customers, staff, and cases
npm run dev               # http://localhost:3000
```

The seed is deterministic: 120 customers, one `PENDING` case each, and three staff members.

| ID | Name             | Role       |
| -- | ---------------- | ---------- |
| 1  | Dana Whitfield   | `REVIEWER` |
| 2  | Marcus Oyelaran  | `REVIEWER` |
| 3  | Sasha Lindqvist  | `VIEWER`   |

## Pages

| Route        | What it does                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `/`          | Case queue — customer details, KYC/card status, case status. Search, filters, pagination; rows open on click, Enter, or Space |
| `/cases/:id` | Case detail — full customer record, mock documents, case history, and approve/reject controls for reviewers              |
| `/audit-log` | Every decision, most recent first, linked back to its case                                                                 |

## Acting as review staff

There is no login. The header dropdown picks which `ReviewStaff` you are acting as; the choice is stored in `localStorage` under `kyc.actingStaffId` and sent on mutating requests as the `x-staff-id` header.

**Role is enforced on the server, not in the UI.** The decision route looks the staff member up in the database and reads their role from there, so a client claiming `role: "REVIEWER"` in the body or an `x-staff-role` header changes nothing — a viewer calling the API directly gets a `403`.

![Case detail while acting as a viewer](docs/case-detail-viewer.png)

On success the case update and the audit insert run in a single `prisma.$transaction`, so a case never changes status without a matching audit row.

![Audit log](docs/audit-log.png)

## API

### `GET /api/staff`

The review staff available in the picker.

### `GET /api/cases`

A page of review cases, each with its customer nested under `user`.

| Query param  | Description                                            |
| ------------ | ------------------------------------------------------ |
| `page`       | 1-based, 9 rows per page; out-of-range values are clamped |
| `search`     | Matches first name, last name, email, or exact user ID |
| `caseStatus` | `PENDING` \| `APPROVED` \| `REJECTED`                  |
| `kycStatus`  | `PENDING` \| `SUCCESS` \| `FAILED`                     |
| `cardStatus` | `PENDING` \| `ACTIVATED` \| `BLOCKED`                  |

Filters combine with AND. Response: `{ cases, page, pageSize, total, totalPages }`.

### `POST /api/cases/:id/decision`

Approve or reject a case and write an audit entry.

```bash
# reviewer -> 200
curl -X POST http://localhost:3000/api/cases/1/decision \
  -H 'content-type: application/json' -H 'x-staff-id: 1' \
  -d '{"action":"APPROVE"}'

# viewer -> 403
curl -X POST http://localhost:3000/api/cases/1/decision \
  -H 'content-type: application/json' -H 'x-staff-id: 3' \
  -d '{"action":"APPROVE"}'
```

| Status | When                                       |
| ------ | ------------------------------------------ |
| `200`  | Case updated, audit entry written          |
| `400`  | `action` is not `APPROVE`/`REJECT`, or the body is not JSON |
| `401`  | Missing or unknown `x-staff-id`            |
| `403`  | Acting staff is a viewer, not a reviewer   |
| `404`  | No such case                               |
| `409`  | Case already has the requested status      |

Authorization is checked before the body is parsed, so an unauthenticated or viewer caller gets `401`/`403` rather than a validation error.

## Data model

Defined in `prisma/schema.prisma`. SQLite has no native enum type, so statuses are stored as strings and validated against the unions in `src/lib/users.ts`.

`User` — the customer being KYC-ed:

| Field         | Type       | Notes                                 |
| ------------- | ---------- | ------------------------------------- |
| `id`          | `Int`      | User ID shown in the table            |
| `firstName`   | `String`   |                                       |
| `lastName`    | `String`   |                                       |
| `email`       | `String`   | Unique                                |
| `kycStatus`   | `String`   | `PENDING` \| `SUCCESS` \| `FAILED`    |
| `isPrimary`   | `Boolean`  |                                       |
| `canWithdraw` | `Boolean`  |                                       |
| `cardStatus`  | `String`   | `PENDING` \| `ACTIVATED` \| `BLOCKED` |
| `createdAt`   | `DateTime` |                                       |
| `updatedAt`   | `DateTime` |                                       |

`ReviewStaff` — the internal operator doing the reviewing:

| Field  | Type     | Notes                  |
| ------ | -------- | ---------------------- |
| `id`   | `Int`    |                        |
| `name` | `String` |                        |
| `role` | `String` | `REVIEWER` \| `VIEWER` |

`Case` — "this customer's KYC needs review":

| Field       | Type       | Notes                                 |
| ----------- | ---------- | ------------------------------------- |
| `id`        | `Int`      |                                       |
| `userId`    | `Int`      | FK → `User`                           |
| `status`    | `String`   | `PENDING` \| `APPROVED` \| `REJECTED` |
| `createdAt` | `DateTime` |                                       |

`AuditLog` — append-only record of decisions:

| Field            | Type       | Notes                 |
| ---------------- | ---------- | --------------------- |
| `id`             | `Int`      |                       |
| `timestamp`      | `DateTime` |                       |
| `staffId`        | `Int`      | FK → `ReviewStaff`    |
| `caseId`         | `Int`      | FK → `Case`           |
| `action`         | `String`   | `APPROVE` \| `REJECT` |
| `previousStatus` | `String`   |                       |
| `newStatus`      | `String`   |                       |

## Project layout

```
prisma/
  schema.prisma            models and migrations source of truth
  seed.ts                  120 customers, 3 staff, 1 pending case per customer
src/
  app/
    page.tsx               case queue
    cases/[id]/page.tsx    case detail, mock documents, case history
    audit-log/page.tsx     decisions, newest first
    api/staff              GET staff
    api/cases              GET paged cases
    api/cases/[id]/decision  POST approve/reject
  components/
    ActingStaffProvider.tsx  loads staff, persists the acting-as choice
    AppHeader.tsx            nav + acting-as picker
    CaseTable.tsx            queue table, search, filters, pagination
    CaseDecision.tsx         approve/reject panel (reviewers only)
  lib/
    prisma.ts              Prisma singleton
    auth.ts                resolves x-staff-id to a staff record
    users.ts               status unions, page size, shared types
```

## Scripts

| Script               | Purpose                              |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Dev server                           |
| `npm run build`      | `prisma generate` + production build |
| `npm run lint`       | ESLint                               |
| `npm run typecheck`  | `tsc --noEmit`                       |
| `npm run db:migrate` | Apply migrations                     |
| `npm run db:seed`    | Reseed sample data                   |
| `npm run db:reset`   | Drop, re-migrate, and reseed         |

Restart the dev server after `npm run db:reset` — it holds on to the old generated Prisma client. Don't run `npm run build` while the dev server is running; they share `.next`.

## Notes and limitations

- No authentication: the acting-as picker is a stand-in for a real session. Role checks are still server-side, so swapping in real auth means replacing how `src/lib/auth.ts` resolves the caller and nothing else.
- Documents are mock filenames derived from the user ID; there is no upload or storage.
- SQLite keeps setup to one command. Moving to Postgres is a datasource change plus a fresh migration.

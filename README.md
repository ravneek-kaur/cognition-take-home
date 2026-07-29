# KYC User Management Dashboard

Next.js + Prisma (SQLite) dashboard for reviewing customer KYC records.

Customers (`User`) are reviewed by internal staff (`ReviewStaff`) through review `Case`s; every decision is recorded in `AuditLog`.

## Data model

`User` — the customer being KYC-ed (`prisma/schema.prisma`):

| Field         | Type      | Notes                                  |
| ------------- | --------- | -------------------------------------- |
| `id`          | `Int`     | User ID shown in the table             |
| `firstName`   | `String`  |                                        |
| `lastName`    | `String`  |                                        |
| `email`       | `String`  | Unique                                 |
| `kycStatus`   | `String`  | `PENDING` \| `SUCCESS` \| `FAILED`     |
| `isPrimary`   | `Boolean` |                                        |
| `canWithdraw` | `Boolean` |                                        |
| `cardStatus`  | `String`  | `PENDING` \| `ACTIVATED` \| `BLOCKED`  |
| `createdAt`   | `DateTime`|                                        |
| `updatedAt`   | `DateTime`|                                        |

`ReviewStaff` — the internal operator doing the reviewing:

| Field  | Type     | Notes                    |
| ------ | -------- | ------------------------ |
| `id`   | `Int`    |                          |
| `name` | `String` |                          |
| `role` | `String` | `REVIEWER` \| `VIEWER`   |

`Case` — "this customer's KYC needs review":

| Field       | Type       | Notes                                    |
| ----------- | ---------- | ---------------------------------------- |
| `id`        | `Int`      |                                          |
| `userId`    | `Int`      | FK → `User`                              |
| `status`    | `String`   | `PENDING` \| `APPROVED` \| `REJECTED`    |
| `createdAt` | `DateTime` |                                          |

`AuditLog` — append-only record of decisions:

| Field            | Type       | Notes                  |
| ---------------- | ---------- | ---------------------- |
| `id`             | `Int`      |                        |
| `timestamp`      | `DateTime` |                        |
| `staffId`        | `Int`      | FK → `ReviewStaff`     |
| `caseId`         | `Int`      | FK → `Case`            |
| `action`         | `String`   | `APPROVE` \| `REJECT`  |
| `previousStatus` | `String`   |                        |
| `newStatus`      | `String`   |                        |

Status values are declared in `src/lib/users.ts` (SQLite has no native enum type).

The seed creates 120 customers, one pending case each, and three staff: `1` Dana Whitfield (reviewer), `2` Marcus Oyelaran (reviewer), `3` Sasha Lindqvist (viewer).

## Getting started

```bash
npm install
cp .env.example .env      # DATABASE_URL="file:./dev.db"
npx prisma migrate dev    # creates the SQLite DB, seeds customers, staff, and cases
npm run dev               # http://localhost:3000
```

## Scripts

| Script              | Purpose                                    |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Dev server                                 |
| `npm run build`     | `prisma generate` + production build       |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | `tsc --noEmit`                             |
| `npm run db:migrate`| Apply migrations                           |
| `npm run db:seed`   | Reseed sample data                        |
| `npm run db:reset`  | Drop, re-migrate, and reseed               |

## Acting as review staff

There is no login. The header dropdown picks which `ReviewStaff` you are acting as; the choice is kept in `localStorage` and sent on mutating requests as the `x-staff-id` header. The server re-reads that staff member's role from the database on every decision, so hiding the buttons is only cosmetic — a viewer calling the API directly gets a 403.

## API

`GET /api/staff` — the review staff available in the picker.

`GET /api/cases` — a page of review cases, each with its customer.

| Query param  | Description                                     |
| ------------ | ----------------------------------------------- |
| `page`       | 1-based page number (9 rows per page)           |
| `search`     | Matches first name, last name, email, or ID     |
| `caseStatus` | `PENDING` \| `APPROVED` \| `REJECTED`           |
| `kycStatus`  | `PENDING` \| `SUCCESS` \| `FAILED`              |
| `cardStatus` | `PENDING` \| `ACTIVATED` \| `BLOCKED`           |

Response: `{ cases, page, pageSize, total, totalPages }`.

`POST /api/cases/:id/decision` — approve or reject a case and write an audit entry.

```bash
curl -X POST http://localhost:3000/api/cases/1/decision \
  -H 'content-type: application/json' -H 'x-staff-id: 1' \
  -d '{"action":"APPROVE"}'
```

| Status | When                                        |
| ------ | ------------------------------------------- |
| `200`  | Case updated, audit entry written           |
| `400`  | `action` is not `APPROVE`/`REJECT`          |
| `401`  | Missing or unknown `x-staff-id`             |
| `403`  | Acting staff is a viewer, not a reviewer    |
| `404`  | No such case                                |
| `409`  | Case already has the requested status       |

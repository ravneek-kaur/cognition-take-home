# KYC User Management Dashboard

Next.js + Prisma (SQLite) dashboard for reviewing customer KYC records.

## Data model

`User` (`prisma/schema.prisma`):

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

Status values are declared in `src/lib/users.ts` (SQLite has no native enum type).

## Getting started

```bash
npm install
cp .env.example .env      # DATABASE_URL="file:./dev.db"
npx prisma migrate dev    # creates the SQLite DB and seeds 120 users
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
| `npm run db:seed`   | Reseed sample users                        |
| `npm run db:reset`  | Drop, re-migrate, and reseed               |

## API

`GET /api/users` returns a page of users.

| Query param  | Description                                     |
| ------------ | ----------------------------------------------- |
| `page`       | 1-based page number (9 rows per page)           |
| `search`     | Matches first name, last name, email, or ID     |
| `kycStatus`  | `PENDING` \| `SUCCESS` \| `FAILED`              |
| `cardStatus` | `PENDING` \| `ACTIVATED` \| `BLOCKED`           |

Response: `{ users, page, pageSize, total, totalPages }`.

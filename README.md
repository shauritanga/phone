# Phone Installment Device Management Platform

Backend-first implementation for a consent-based Android Enterprise device management platform for phone installment sellers.

The system is designed for legal, transparent device locking on company-sold Android devices enrolled before handover. It does not implement malware, hidden control, spyware, wipe/damage behavior, or bypass features.

## Stack

- Backend: NestJS, TypeScript, PostgreSQL, Prisma, JWT, RBAC, Swagger
- Dashboard stub: Next.js, TypeScript, Tailwind CSS, shadcn/ui-ready structure
- Android stub: Kotlin concept for Device Owner Mode, DevicePolicyManager, Lock Task Mode, FCM/polling

## Setup

```bash
cp .env.example .env
npm install
npm run backend:prisma -- generate
npm run backend:prisma -- migrate dev --name init
npm run seed -w apps/backend
npm run backend:dev
```

Backend runs on `http://localhost:3000`. Swagger is available at `http://localhost:3000/docs`.

The backend expects a PostgreSQL database reachable through `DATABASE_URL` in `.env`. Install and run PostgreSQL directly on your machine or use any managed/local PostgreSQL service you prefer.

## Seed Admin

Defaults come from `.env`:

- Email: `admin@example.com`
- Password: `ChangeMe123!`

Change these before production.

## Backend Notes

- Access tokens are JWTs.
- Refresh tokens are JWTs stored as bcrypt hashes on the user record.
- Passwords are hashed with bcrypt.
- Global validation strips unknown DTO fields.
- Lock and unlock actions create audit logs.
- Payments are applied in a Prisma transaction and can automatically queue unlock commands when overdue balances are fully paid.
- Customer deletion is blocked when devices or plans exist.

## Consent And Device Locking

Locking requires:

- Customer consent fields set on the customer record.
- Device enrolled with `ENROLLED` status.
- Active installment plan for the device/customer.
- At least one unpaid schedule item past due.

Android devices should be provisioned as Device Owner before customer handover. The mobile app must show a clear company/payment screen and use Android Enterprise APIs.

## Project Layout

```text
apps/backend      NestJS API
apps/dashboard    Next.js dashboard stub
apps/android      Android Kotlin Device Owner app
docs/API.md       Endpoint summary
```

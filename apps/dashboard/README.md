# Admin Dashboard Stub

This package is reserved for the Next.js dashboard. The backend-first pass defines the page map and API contract so the UI can be implemented against stable endpoints.

## Pages

- `/login`
- `/dashboard`
- `/customers`
- `/customers/[id]`
- `/devices`
- `/devices/[id]`
- `/devices/register`
- `/installment-plans`
- `/payments/new`
- `/overdue`
- `/locked-devices`
- `/audit-logs`

## Integration Defaults

- API base URL: `NEXT_PUBLIC_API_URL=http://localhost:3000`
- Auth: store access token in memory or secure httpOnly session proxy; refresh with `/auth/refresh`.
- Forms: React Hook Form plus Zod.
- Components: shadcn/ui primitives with Tailwind CSS.
- Device detail should consume `/devices/:id`, `/devices/:id/status`, and `/devices/:id/commands`.

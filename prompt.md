You are a senior full-stack software engineer.

Build a production-ready Phone Installment Device Management Platform.

The system helps a phone seller manage customers who buy Android phones by monthly installment. The system must allow legal, consent-based device locking when a customer is overdue.

IMPORTANT:
- Do not build malware, spyware, hidden control, or bypass features.
- The customer must be informed and must consent in the contract.
- Device locking must only work on company-sold Android devices enrolled before handover.
- Use Android Enterprise / Device Owner Mode, not a normal hidden app.
- The app must show a clear payment/lock screen, not secretly damage or wipe the device.

TECH STACK:
Backend:
- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT authentication
- Role-based access control
- Swagger/OpenAPI

Admin Dashboard:
- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Hook Form
- Zod validation

Mobile App:
- Android Kotlin
- DevicePolicyManager
- Lock Task Mode / kiosk mode
- Firebase Cloud Messaging or polling fallback
- Secure device registration token

BACKEND REQUIREMENTS:

Create NestJS backend with these modules:
1. auth
2. users
3. customers
4. devices
5. installment-plans
6. installment-schedules
7. payments
8. lock-commands
9. audit-logs
10. notifications

DATABASE MODELS:

User:
- id
- name
- email
- passwordHash
- role: ADMIN, STAFF
- isActive
- createdAt
- updatedAt

Customer:
- id
- fullName
- phoneNumber
- email
- nationalId
- address
- status: ACTIVE, OVERDUE, COMPLETED, DEFAULTED
- createdAt
- updatedAt

Device:
- id
- customerId
- imei
- serialNumber
- brand
- model
- deviceToken
- fcmToken
- enrollmentStatus: PENDING, ENROLLED, REMOVED
- lockStatus: UNLOCKED, LOCKED
- lastSeenAt
- createdAt
- updatedAt

InstallmentPlan:
- id
- customerId
- deviceId
- totalAmount
- depositAmount
- monthlyAmount
- durationMonths
- startDate
- endDate
- status: ACTIVE, COMPLETED, CANCELLED, DEFAULTED
- createdAt
- updatedAt

InstallmentSchedule:
- id
- planId
- dueDate
- amountDue
- amountPaid
- status: PENDING, PARTIAL, PAID, OVERDUE
- createdAt
- updatedAt

Payment:
- id
- customerId
- planId
- scheduleId nullable
- amount
- paymentMethod
- referenceNumber
- paidAt
- createdBy
- createdAt

LockCommand:
- id
- deviceId
- command: LOCK, UNLOCK
- reason
- status: PENDING, SENT, ACKNOWLEDGED, FAILED
- issuedBy
- acknowledgedAt
- createdAt

AuditLog:
- id
- actorId
- action
- entityType
- entityId
- metadata JSON
- ipAddress
- createdAt

API REQUIREMENTS:

Auth:
- POST /auth/login
- POST /auth/refresh
- GET /auth/me

Customers:
- POST /customers
- GET /customers
- GET /customers/:id
- PATCH /customers/:id
- DELETE /customers/:id

Devices:
- POST /devices
- GET /devices
- GET /devices/:id
- PATCH /devices/:id
- POST /devices/:id/register-token
- POST /devices/:id/heartbeat
- GET /devices/:id/status

Installments:
- POST /installment-plans
- GET /installment-plans
- GET /installment-plans/:id
- POST /installment-plans/:id/generate-schedule
- GET /installment-plans/:id/schedule

Payments:
- POST /payments
- GET /payments
- GET /customers/:id/payments

Lock Commands:
- POST /devices/:id/lock
- POST /devices/:id/unlock
- GET /devices/:id/commands
- POST /devices/:id/commands/:commandId/acknowledge

Reports:
- GET /reports/summary
- GET /reports/overdue
- GET /reports/payments
- GET /reports/locked-devices

BUSINESS RULES:

1. A customer can have one or many devices.
2. A device belongs to one customer.
3. A device can only be locked if:
   - customer has signed consent
   - installment plan is active
   - at least one schedule item is overdue
4. A device should be unlocked automatically when overdue amount is fully paid.
5. Every lock/unlock action must be recorded in AuditLog.
6. Device heartbeat should update lastSeenAt.
7. Backend should expose a device status endpoint returning:
   - customer status
   - lockStatus
   - overdue amount
   - next due date
   - latest command

SECURITY REQUIREMENTS:

- Use JWT access token and refresh token.
- Hash passwords using bcrypt.
- Use role-based guards.
- Validate DTOs using class-validator.
- Use global validation pipe.
- Use helmet and CORS configuration.
- Never expose passwordHash.
- Use Prisma transactions for payment updates.
- Add pagination to list endpoints.
- Add audit logs for all sensitive actions.
- Add environment variables using @nestjs/config.

DASHBOARD REQUIREMENTS:

Create a clean admin dashboard with:

Pages:
1. Login
2. Dashboard overview
3. Customers list
4. Customer details
5. Devices list
6. Device details
7. Register device
8. Installment plans
9. Payment recording
10. Overdue customers
11. Locked devices
12. Audit logs

Dashboard cards:
- Total customers
- Active installment plans
- Overdue customers
- Locked devices
- Total paid this month
- Outstanding balance

Device detail page must have:
- customer info
- device info
- lock status
- last seen time
- payment status
- lock button
- unlock button
- command history

MOBILE APP REQUIREMENTS:

Create Android Kotlin app concept with:
- Device enrollment screen
- Backend registration using device token
- Heartbeat sync
- Payment status check
- Lock screen activity
- Unlock flow after backend confirms payment
- Firebase Cloud Messaging listener
- Polling fallback every few minutes

Use DevicePolicyManager and Lock Task Mode.
The app should:
- Run only on enrolled company devices
- Show clear company name and payment message
- Block normal use only when backend says LOCKED
- Allow emergency contacts if configured
- Never hide from user
- Never collect private user data unnecessarily

DELIVERABLES:

Generate:
1. NestJS backend project structure
2. Prisma schema
3. DTOs
4. Services
5. Controllers
6. Guards
7. Auth logic
8. Local PostgreSQL setup using DATABASE_URL
9. Swagger setup
10. Seed admin user
11. Next.js dashboard structure
12. Android Kotlin app structure/concept
13. README with setup instructions
14. .env.example
15. API documentation

Start with the backend first.

Use clean architecture, modular code, and production-ready naming.

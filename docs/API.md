# API Documentation

Swagger is served from the backend at `/docs`.

## Auth

- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`

Mobile Device Owner clients authenticate operational device endpoints with `X-Device-Token`. The token is registered through `POST /devices/:id/register-token`, then required for:

- `POST /devices/:id/heartbeat`
- `GET /devices/:id/status`
- `GET /devices/:id/commands`
- `POST /devices/:id/commands/:commandId/acknowledge`

## Customers

- `POST /customers`
- `GET /customers?page=1&limit=20&search=`
- `GET /customers/:id`
- `PATCH /customers/:id`
- `DELETE /customers/:id`

## Devices

- `POST /devices`
- `GET /devices`
- `GET /devices/:id`
- `PATCH /devices/:id`
- `POST /devices/:id/register-token`
- `POST /devices/:id/heartbeat`
- `GET /devices/:id/status`

## Installments

- `POST /installment-plans`
- `GET /installment-plans`
- `GET /installment-plans/:id`
- `POST /installment-plans/:id/generate-schedule`
- `GET /installment-plans/:id/schedule`

## Payments

- `POST /payments`
- `GET /payments`
- `GET /customers/:id/payments`

## Lock Commands

- `POST /devices/:id/lock`
- `POST /devices/:id/unlock`
- `GET /devices/:id/commands`
- `POST /devices/:id/commands/:commandId/acknowledge`

## Reports

- `GET /reports/summary`
- `GET /reports/overdue`
- `GET /reports/payments`
- `GET /reports/locked-devices`

## Device Status Response

```json
{
  "customerStatus": "OVERDUE",
  "lockStatus": "LOCKED",
  "overdueAmount": "120.00",
  "nextDueDate": "2026-06-10T00:00:00.000Z",
  "latestCommand": {
    "id": "uuid",
    "command": "LOCK",
    "status": "PENDING"
  }
}
```

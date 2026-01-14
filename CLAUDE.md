# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A multi-tenant restaurant CRM SaaS that processes order webhooks, manages customer data, and sends automated SMS review requests via Twilio.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Prisma ORM, PostgreSQL, Twilio SMS, Tailwind CSS

## Development Commands

```bash
# Development
npm run dev              # Start dev server at http://localhost:3000
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run Next.js linter

# Database
npm run db:push          # Push Prisma schema to database (no migrations)
npm run db:studio        # Open Prisma Studio GUI at http://localhost:5555
```

## Environment Setup

Required environment variables in `.env`:
- `DATABASE_URL` - PostgreSQL connection string
- `TWILIO_ACCOUNT_SID` - Twilio account identifier
- `TWILIO_AUTH_TOKEN` - Twilio authentication token
- `TWILIO_PHONE_NUMBER` - Twilio phone number for sending SMS

## Architecture

### Multi-tenancy Model

All data is scoped by `restaurantId`. Every customer, order, and automation log belongs to a single restaurant. When implementing features:
- Always filter queries by `restaurantId` from the session
- Never expose data across restaurant boundaries
- Session contains both `userId` and `restaurantId`

### Authentication Flow

Sessions are managed via HTTP-only cookies containing `{ userId, restaurantId }`:
- Passwords hashed with bcrypt (10 rounds)
- Session helpers in `lib/auth.ts`: `createSession()`, `getSession()`, `destroySession()`
- Registration creates both a Restaurant and User in a single transaction

### Customer Upsert Logic

The webhook at `app/api/webhook/order/route.ts` handles the core business logic:

1. **Lookup:** Find existing customer by phone OR email (within restaurant scope)
2. **Update or Create:**
   - If found: increment `visitCount`, add to `totalSpend`
   - If new: create with `visitCount: 1`, `totalSpend: amount`
3. **Status Recalculation:**
   - NEW: 1 visit
   - REGULAR: 2-5 visits
   - VIP: 6+ visits OR `totalSpend >= 300`
4. **Create Order:** Link to customer
5. **SMS Automation:** If customer has phone, send review request and log result

**Important:** The customer matching uses `OR` conditions - a customer is identified by EITHER phone OR email, whichever matches first.

### Database Models

- **Restaurant** - Tenant container (id, name)
- **User** - Staff accounts with email/password (belongs to Restaurant)
- **Customer** - Customer records (phone, email, name, visitCount, totalSpend, status)
- **Order** - Transaction records (customerId, amount)
- **AutomationLog** - SMS tracking (customerId, orderId, action, status, message)

All models use `cuid()` for IDs. All use cascading deletes when restaurant is removed.

### Prisma Client

Import from `@/lib/prisma.ts` which implements singleton pattern to prevent multiple instances in development:

```typescript
import { prisma } from '@/lib/prisma'
```

### SMS Integration

The `sendReviewRequestSMS()` function in `lib/sms.ts` sends a fixed message: "Thanks for visiting! Would you mind leaving us a quick review?"

Returns `{ success: boolean; message?: string }` - always log the result to AutomationLog table.

## Key API Endpoints

### POST `/api/webhook/order`

Processes orders from external systems. Required fields:
- `restaurantId` (string)
- `amount` (number)
- At least one: `customerPhone` OR `customerEmail`

Optional: `customerName`

Response includes updated customer status, visit count, and order ID.

### POST `/api/auth/register`

Creates a new restaurant tenant and admin user. Fields:
- `email`, `password`, `name`, `restaurantName`

Automatically creates session after registration.

### POST `/api/auth/login`

Authenticates user with email/password, creates session.

## Page Structure

- `/login` - Combined login/registration page (client component)
- `/dashboard` - KPI overview (requires session)
- `/customers` - Customer table view (requires session)

All protected pages must call `getSession()` and redirect to `/login` if null.

## Testing the Webhook

Get your `restaurantId` from Prisma Studio, then:

```bash
curl -X POST http://localhost:3000/api/webhook/order \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": "YOUR_RESTAURANT_ID",
    "customerPhone": "+15551234567",
    "customerEmail": "test@example.com",
    "customerName": "Test Customer",
    "amount": 50.00
  }'
```

## Import Aliases

The project uses `@/*` to reference root-level files:
- `@/lib/prisma` → `/lib/prisma.ts`
- `@/app/...` → `/app/...`

---

## Product Requirements Specification

You are my senior full-stack engineer. Build a minimal, production-ready SaaS MVP for restaurants.

**NON-NEGOTIABLE STACK:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Twilio for SMS

**GOAL:**
A multi-tenant restaurant CRM that:
- Accepts order webhooks
- Stores customers and orders
- Sends an automatic review-request SMS
- Shows a simple dashboard

**STRICT FEATURE LIMIT:**
You MUST NOT add features I do not explicitly request.
Do NOT add:
- Role systems
- Permissions
- Advanced analytics
- Complex UI
- Marketing pages

**DATABASE MODELS:**
Restaurant, User, Customer, Order, AutomationLog
(All records scoped by restaurantId)

**BUSINESS LOGIC:**
- Customers upserted by phone OR email
- Visit count + total spend updated per order
- Status logic:
  - New = 1 visit
  - Regular = 2–5 visits
  - VIP = 6+ visits OR spend ≥ 300
- After order:
  - If phone exists, send SMS:
    "Thanks for visiting! Would you mind leaving us a quick review?"
  - Log the result

**FRONTEND PAGES:**
- /login
- /dashboard (KPIs only)
- /customers (table view)

**API ROUTES:**
- POST /api/webhook/order
- POST /api/auth/login
- POST /api/auth/register

**REQUIREMENTS:**
- Passwords hashed with bcrypt
- Simple email/password auth only
- Clean, readable code
- Minimal dependencies
- Must run locally
- Provide full file tree and all code

**OUTPUT:**
- All files with full content
- prisma/schema.prisma
- README with setup steps

**IMPORTANT:**
- Simplicity > elegance
- Speed to first paying restaurant > perfection

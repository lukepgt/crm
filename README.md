# Restaurant CRM SaaS MVP

A minimal, production-ready multi-tenant restaurant CRM that accepts order webhooks, manages customers, and sends automated SMS review requests.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Twilio SMS

## Features

- Multi-tenant architecture (scoped by restaurantId)
- Order webhook processing
- Automatic customer upsert by phone or email
- Customer status tracking (New, Regular, VIP)
- Automated SMS review requests via Twilio
- Dashboard with KPIs
- Customer table view
- Simple email/password authentication

## Database Models

- **Restaurant**: Multi-tenant container
- **User**: Restaurant staff with email/password auth
- **Customer**: Phone/email, visit count, total spend, status
- **Order**: Transaction records
- **AutomationLog**: SMS automation tracking

## Customer Status Logic

- **New**: 1 visit
- **Regular**: 2-5 visits
- **VIP**: 6+ visits OR total spend ≥ $300

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- PostgreSQL database running
- Twilio account (for SMS)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your actual values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/restaurant_crm?schema=public"
TWILIO_ACCOUNT_SID="your_twilio_account_sid"
TWILIO_AUTH_TOKEN="your_twilio_auth_token"
TWILIO_PHONE_NUMBER="+1234567890"
```

### 4. Set Up Database

Push the Prisma schema to your database:

```bash
npm run db:push
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Create Your First Account

1. Navigate to `/login`
2. Click "Need an account? Register"
3. Fill in:
   - Your name
   - Restaurant name
   - Email
   - Password
4. Click "Register"

You'll be automatically logged in and redirected to the dashboard.

## API Endpoints

### Authentication

#### POST `/api/auth/register`

Create a new restaurant and user account.

```json
{
  "email": "owner@restaurant.com",
  "password": "secure123",
  "name": "John Doe",
  "restaurantName": "Joe's Pizza"
}
```

#### POST `/api/auth/login`

Login with existing credentials.

```json
{
  "email": "owner@restaurant.com",
  "password": "secure123"
}
```

### Webhooks

#### POST `/api/webhook/order`

Process a new order. Creates/updates customer, creates order record, sends SMS if phone exists.

```json
{
  "restaurantId": "clx123...",
  "customerPhone": "+15551234567",
  "customerEmail": "customer@example.com",
  "customerName": "Jane Smith",
  "amount": 45.99
}
```

**Required fields:**
- `restaurantId`
- `amount`
- At least one: `customerPhone` OR `customerEmail`

**Response:**

```json
{
  "success": true,
  "customer": {
    "id": "clx456...",
    "status": "NEW",
    "visitCount": 1,
    "totalSpend": 45.99
  },
  "order": {
    "id": "clx789..."
  }
}
```

## Pages

- **`/login`**: Authentication (login/register)
- **`/dashboard`**: KPIs and customer breakdown
- **`/customers`**: Table view of all customers

## Testing the Webhook

You can test the order webhook using curl:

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

Replace `YOUR_RESTAURANT_ID` with your actual restaurant ID (found in the database or via Prisma Studio).

## Database Management

View and edit data using Prisma Studio:

```bash
npm run db:studio
```

This opens a GUI at [http://localhost:5555](http://localhost:5555).

## Production Deployment

1. Set up a PostgreSQL database (e.g., on Railway, Supabase, or Neon)
2. Add environment variables to your hosting platform
3. Build the application:

```bash
npm run build
```

4. Start the production server:

```bash
npm start
```

## Project Structure

```
/app
  /api
    /auth
      /login         # Login endpoint
      /register      # Registration endpoint
    /webhook
      /order         # Order webhook
  /customers         # Customers page
  /dashboard         # Dashboard page
  /login             # Login page
  layout.tsx         # Root layout
  page.tsx           # Root redirect
  globals.css        # Global styles

/lib
  auth.ts            # Auth utilities (bcrypt, sessions)
  prisma.ts          # Prisma client
  sms.ts             # Twilio SMS service

/prisma
  schema.prisma      # Database schema

package.json
tsconfig.json
tailwind.config.ts
next.config.js
```

## Business Logic

### Customer Upsert

When an order webhook is received:

1. Search for existing customer by phone OR email
2. If found, increment visit count and add to total spend
3. If not found, create new customer with visit count = 1
4. Recalculate customer status based on updated metrics

### SMS Automation

After order processing:

1. Check if customer has a phone number
2. If yes, send SMS: "Thanks for visiting! Would you mind leaving us a quick review?"
3. Log the result (success/failed) in AutomationLog table

## Security

- Passwords hashed with bcrypt (10 rounds)
- HTTP-only cookies for session management
- All customer/order data scoped by restaurantId
- SQL injection protection via Prisma

## License

MIT
# crm
# crm
# crm
# crm1
# crm1

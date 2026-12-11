# Razorpay setup

The pricing page (`/pricing`) and the payment page (`/checkout`) are ready. The
server creates the order and checks the payment signature. You only need to add
your Razorpay keys.

The Pro plan is ₹1 per month for now. It is a test price. Change it in two
places when you go live: `src/lib/plans.ts` and `PLAN_PRICES` in `server.ts`.

## 1. Create the Razorpay account

1. Open https://dashboard.razorpay.com/signup and create the account.
2. Finish the business profile. Test mode works before the account is approved.

## 2. Copy the API keys

1. In the dashboard, switch to **Test mode**.
2. Open **Account & Settings → API Keys** and click **Generate Key**.
3. Copy the **Key ID** (starts with `rzp_test_`) and the **Key Secret**.

## 3. Add the keys to the project

Open `.env.local` in the project root and add:

```
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"
```

The secret is read only by `server.ts`. The browser gets the public key id from
`GET /api/payments/config`, so no `VITE_` variable is needed.

Restart the server after you change `.env.local`:

```
npx tsx server.ts
```

## 4. Test a payment

1. Sign in to the app.
2. Open http://localhost:3000/pricing and click **Go Pro**.
3. Click **Pay ₹1**.
4. In the Razorpay window use a test method:
   - Card: `4111 1111 1111 1111`, any future expiry, any CVV, OTP `1234`.
   - UPI: `success@razorpay`.
5. The page shows **Pro is active** when the signature check passes.

## 5. Go live

1. Complete the KYC in the Razorpay dashboard.
2. Switch the dashboard to **Live mode** and generate live keys (`rzp_live_`).
3. Replace the two values in `.env.local` (and in your host's environment
   variables) with the live keys.
4. Set the real price in `src/lib/plans.ts` and in `PLAN_PRICES` in `server.ts`.
   Remove `testPrice: true` from the Pro plan.

## 6. Optional: keep a record of each paid month

`POST /api/payments/verify` saves the payment in a `subscriptions` table when
the table exists. It logs a warning and still confirms the payment when the
table is missing. To create it, run this in the Supabase SQL editor:

```sql
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null,
  status text not null default 'active',
  razorpay_order_id text,
  razorpay_payment_id text unique,
  amount_inr integer not null default 0,
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "read own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);
```

The server uses the service role key, so it can write the row without a policy.

## Endpoints

| Method | Path | Who | What |
| --- | --- | --- | --- |
| GET | `/api/payments/config` | anyone | Public key id and whether payments are on |
| POST | `/api/payments/create-order` | signed-in user | Creates a Razorpay order for a plan |
| POST | `/api/payments/verify` | signed-in user | Checks the payment signature |

Without the two keys, `/api/payments/config` returns `configured: false` and the
checkout page shows a "not switched on" notice instead of the pay button.

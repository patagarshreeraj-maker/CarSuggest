# CarSuggest — Supabase Auth setup

The app ships four standalone auth pages backed by Supabase Auth:

| Page | URL | Methods |
| --- | --- | --- |
| Sign in | `/signin` | Email + password, phone OTP, Google |
| Sign up | `/signup` | Email + password, Google |
| Forgot password | `/forgot-password` | Emails a one-time recovery link |
| Reset password | `/reset-password` | Sets a new password from that link |
| OAuth callback | `/auth/callback` | Completes the Google redirect |

The main product stays at `/app`; the marketing page stays at `/`.

---

## 1. Environment variables (`/.env.local`)

```dotenv
SUPABASE_URL="https://<project-ref>.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"   # server only, never exposed
SUPABASE_ANON_KEY="<anon-or-publishable-key>"    # publishable, used by Google OAuth
APP_URL="http://localhost:3000"                  # no trailing slash
```

- `SUPABASE_SERVICE_ROLE_KEY` is only read by `server.ts` (sign-up, sign-in, OTP
  verification, password updates, user data). It is never sent to the browser.
- `SUPABASE_ANON_KEY` is returned by `GET /api/auth/config` because the browser
  needs it for the Google OAuth redirect. Publishable keys are designed for this.
  `SUPABASE_PUBLISHABLE_KEY` is accepted as a fallback name.
- `APP_URL` builds the password-reset redirect. Set it to the public origin in
  production.

Restart the dev server after editing `.env.local` (`npm run dev`).

## 2. Create the database objects

Open **Supabase → SQL Editor → New query**, paste `supabase/schema.sql`, and run
it. The script is idempotent and creates:

- `profiles`, `user_favorites`, `user_comparisons`, `user_preferences`
- a trigger that keeps `profiles` in sync with `auth.users` for email, Google
  and phone accounts
- row-level-security policies scoped to `auth.uid()`

## 3. URL configuration

**Supabase → Authentication → URL Configuration**

- **Site URL**: `http://localhost:3000` (production: your real origin)
- **Redirect URLs** (add every environment):
  - `http://localhost:3000/**`
  - `https://your-production-domain.com/**`

The app redirects OAuth to `/auth/callback` and recovery emails to
`/reset-password`, so both must be allowed by that wildcard (or list them
explicitly).

## 4. Email + password

**Authentication → Providers → Email**: enabled by default.

- Leave **Confirm email** on for production. When it is on, sign-up returns no
  session and the UI shows the “Confirm your email” screen.
- For quick local testing you can turn it off; sign-up then signs the user in
  immediately.
- Password recovery uses Supabase’s built-in email sender. For reliable
  delivery, add custom SMTP under **Project Settings → Auth → SMTP Settings**
  (e.g. Resend, Postmark, SES).

The reset flow works without the browser SDK: the recovery link carries an
access token, and `POST /api/auth/reset-password` verifies that token with
Supabase before updating the password.

## 5. Google sign-in

1. **Google Cloud Console → APIs & Services → Credentials → Create OAuth client
   ID (Web application).**
2. Authorized JavaScript origin: `http://localhost:3000` (and production).
3. Authorized redirect URI:
   `https://<project-ref>.supabase.co/auth/v1/callback`
4. Copy the Client ID and Client Secret into **Supabase → Authentication →
   Providers → Google**, enable the provider, and save.
5. Set `SUPABASE_ANON_KEY` in `.env.local`. The Google button shows a clear
   “not configured” message until this key exists.

The browser uses the PKCE flow; the code exchange happens on `/auth/callback`
and the resulting Supabase session is exchanged for the app session through
`POST /api/auth/session`.

## 6. Phone OTP

1. **Supabase → Authentication → Providers → Phone**: enable it.
2. Add an SMS provider (Twilio, MessageBird, Vonage or Textlocal) under
   **Authentication → Providers → Phone → SMS provider**. Twilio needs its
   Account SID, Auth Token and a Messaging Service SID / sender number.
3. Optional for development: add **test phone numbers** (with a fixed OTP) in
   the Phone provider settings — these send no real SMS and work without a
   provider.

The UI posts to `/api/auth/phone/send-otp` and `/api/auth/phone/verify-otp`;
both run server-side with the service-role key, so no SMS credentials or anon
key are needed in the browser.

If Twilio (or another provider) is missing, sending returns a Supabase error
and the UI explains that SMS delivery is not configured yet.

## 7. Security notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` — it bypasses RLS.
- `/api/auth/forgot-password` always returns success so it cannot be used to
  enumerate accounts.
- Sign-out calls `auth.admin.signOut(token)` and clears the local tokens.
- Auth pages never put tokens in URLs except the one-time recovery token, which
  is read from the URL hash (never a query string) and consumed immediately.
- Session tokens live in `localStorage` under `driveai_access_token` /
  `driveai_refresh_token`, matching the rest of the app.

## 8. Routes added to the backend

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/auth/config` | Publishable Supabase URL + anon key |
| `POST` | `/api/auth/session` | Validates a browser Supabase session (Google) |
| `POST` | `/api/auth/phone/send-otp` | Sends an SMS OTP |
| `POST` | `/api/auth/phone/verify-otp` | Verifies the OTP and returns an app session |
| `POST` | `/api/auth/forgot-password` | Sends the recovery email |
| `POST` | `/api/auth/reset-password` | Sets a new password with the recovery token |

Existing routes (`/api/auth/signup`, `/signin`, `/refresh`, `/me`, `/signout`)
are unchanged.

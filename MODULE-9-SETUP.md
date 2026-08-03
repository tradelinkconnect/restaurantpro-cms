# RestaurantPro Module 9 — Mobile OTP Verification

## What this module adds

- Six-digit mobile verification PIN for checkout
- Delivery OTP required by default
- Optional pickup OTP
- Configurable code expiry, resend delay, and attempt limit
- One-time verification tokens consumed by the order RPC
- Verified-mobile indicator on customers and orders
- Development mode for local testing without SMS charges
- Database-side enforcement so checkout cannot bypass verification

## 1. Run the migration

Open `supabase/migrations/009_mobile_otp_verification.sql`, copy all SQL, and run it in a new Supabase SQL Editor query.

Do not run older migrations again.

## 2. Development testing

Start the application:

```powershell
npm install
npm run lint
npm run build
npm run dev
```

Open the public website, add an item, and choose Delivery. Enter a valid international-format mobile number. Click **Send verification PIN**.

While **Development OTP mode** is enabled, the six-digit PIN appears in the checkout panel. Enter it and click **Verify**. The order button becomes available after successful verification.

Confirm that:

1. An unverified delivery order cannot be submitted.
2. An incorrect PIN is rejected.
3. The resend timer prevents immediate repeated requests.
4. A correct PIN verifies the number.
5. The verified order appears in Admin → Active Orders.
6. The related customer shows a verified-mobile badge.
7. Reusing the same verification token for another order fails.

## 3. Admin settings

Open:

`http://localhost:3000/admin/orders/settings`

Configure:

- Require OTP for delivery
- Require OTP for pickup
- Development OTP mode
- Code expiry
- Resend delay
- Maximum attempts

Keep Development OTP mode enabled until a real SMS provider is connected.

## 4. Production SMS requirement

Development mode returns the PIN to the browser for local testing only. Before production:

1. Add an SMS provider to Express or a Supabase Edge Function.
2. Send the generated PIN server-side.
3. Disable **Development OTP mode**.
4. Keep provider secrets outside all `VITE_` environment variables.

Do not expose Twilio, WhatsApp, or SMS gateway secrets in React.

## 5. Git commit

```powershell
git status
git add src supabase MODULE-9-SETUP.md
git commit -m "feat(verification): add mobile OTP checkout verification"
git push origin feature/mobile-verification
```

Do not commit `.env`, `node_modules`, or `dist`.

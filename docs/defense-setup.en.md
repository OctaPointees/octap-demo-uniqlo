# Setting up the store for the defense

[Bản tiếng Việt](defense-setup.vi.md)

The store runs on your machine at `http://localhost:3002`. OctaP can't reach localhost, so `npm run demo:tunnel` creates a public address for the webhook. That address accepts the webhook only and opens no store page, so Uniqlo's photos and data never go online.

Run every command in PowerShell, in the store folder:

```powershell
cd D:\FPTU_Document\Fall25\octap-demo-uniqlo
```

Never send `.env.local` to anyone, and don't leave it on the projector longer than needed.

## 1. One-time setup

You need Node 24, Podman (or Docker) and cloudflared.

```powershell
npm install
podman machine start
npx supabase start
```

If there is no `.env.local` yet:

```powershell
Copy-Item .env.example .env.local
npx supabase status -o env
notepad .env.local
```

Fill in `.env.local`:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | `API_URL` from the command above |
| `SUPABASE_SERVICE_ROLE_KEY` | `SERVICE_ROLE_KEY` from the command above |
| `NEXT_PUBLIC_SHOW_INSPECTOR` | `true` (the call log on the right) |
| `STORE_URL` | `http://localhost:3002` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Optional, to send real level-up emails |

Leave the three OctaP lines empty. You paste them on stage:

```
NEXT_PUBLIC_OCTAP_ORG_ID=
OCTAP_API_KEY=
OCTAP_WEBHOOK_SECRET=
```

Load the products, then build:

```powershell
npx supabase migration up
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
npm run build
```

Build again only when the code or `NEXT_PUBLIC_SHOW_INSPECTOR` changes.

## 2. The morning of the defense

1. Plug in the charger, turn off sleep, check the network.
2. Start the database. Existing data is kept.

   ```powershell
   podman machine start
   npx supabase stop
   npx supabase start
   ```

3. In a first PowerShell window, run the store:

   ```powershell
   npm run start -- -p 3002
   ```

4. In a second window, start the tunnel:

   ```powershell
   npm run demo:tunnel
   ```

   If Cloudflare gives no address, the command retries up to 6 times. Copy the `https://….trycloudflare.com/api/octap/webhook` line into your notes. **Keep this window open.** The address changes every time you run the command.

5. Open `http://localhost:3002`. The store should show product photos and **no** sign-in button yet.
6. Open `.env.local` in Notepad, the console tabs and the Owner's mailbox.
7. Allow pop-ups for `localhost:3002` in the browser.

## 3. On stage (Script 3.2.1)

1. Create the API key and paste it into `OCTAP_API_KEY=`.
2. Webhook → Add endpoint → paste the address from part 2 → every event. Paste the signing secret into `OCTAP_WEBHOOK_SECRET=`.
3. Settings → Sign-in origins → add `http://localhost:3002` → Add → **Save**.
4. Paste the organization ID into `NEXT_PUBLIC_OCTAP_ORG_ID=` and save the file (Ctrl+S).
5. In the store window: Ctrl+C, then `npm run start -- -p 3002`. No new build is needed.
6. Reload the page: the sign-in button appears.
7. Console → Webhook → Send test. Do this after step 5, because the store needs the new secret first. Leave at least 10 seconds between tests.

While shopping, these three orders fit the script and have every size in stock:

| Order | Product | Price | Result |
|---|---|---|---|
| 1. Earn and level up | [DRY-EX Áo Hoodie Chống Tia UV](http://localhost:3002/products/m015) | 588,000 ₫ | 5,880 points, reaches Gold |
| 2. Use points | [Quần Dài Xếp Ly Dáng Relax](http://localhost:3002/products/b016) | 588,000 ₫ | Click **Tối đa** (maximum: 5,880 points), 5,880 ₫ off |
| 3. Use the voucher | [Quần Jeans Baggy](http://localhost:3002/products/b015) | 784,000 ₫ | 30,000 ₫ off |

If rehearsals run the stock down, run the product import from part 1 again to restore it. Orders are kept.

Notes:

- With the rule 100,000 ₫ = 1,000 points, the first order needs at least **500,000 ₫ of goods** (before shipping) to reach Gold (5,000 points).
- The voucher in WF-03 costs 3,000 points, which come from order 2. Wait until the points from order 2 are confirmed before getting the voucher.
- After you cancel a points redemption, choose **the same number of points** again. Held points can take up to 30 minutes to return.

## 4. Reset between rehearsals

1. Clear the values of the three OctaP lines in `.env.local` and save.
2. Close the store tab to sign the customer out.
3. Restart the store (Ctrl+C, `npm run start -- -p 3002`).
4. In the old organization, turn off the old webhook.
5. Create a new organization for the next rehearsal.

You don't need to remove `http://localhost:3002` from the old organization: several organizations can list localhost at once. Don't run `npx supabase db reset`; it deletes every order and product.

## 5. Quick fixes

| What you see | What to do |
|---|---|
| No sign-in button | The organization ID is missing, the file isn't saved, or the store wasn't restarted |
| The sign-in window shows 403 | Check `http://localhost:3002` in Sign-in origins: `http`, no trailing `/`, and Save was clicked |
| The sign-in window doesn't open | Allow pop-ups for `localhost:3002` |
| Send test shows 503 | `OCTAP_WEBHOOK_SECRET` is missing or the store wasn't restarted |
| Send test shows 400 | Wrong secret. Paste it again, save, restart |
| Send test shows 502 | The store isn't running on port 3002 |
| Send test can't connect | The tunnel is down. An endpoint's address can't be edited, so run `npm run demo:tunnel` again, add a new endpoint with the new address, paste the new secret, restart |
| The tunnel won't start | Switch networks (4G). If it still fails, skip Send test: sign-in, earning and using points don't go through the tunnel |
| Products don't load | Repeat step 2 of part 2 |
| Port 3002 is busy | Close the old store window. Don't switch ports: the sign-in origin must match the port |

# Running the store for the defense

[Bản tiếng Việt](defense-setup.vi.md)

Run every command in PowerShell, in the store folder:

```powershell
cd D:\FPTU_Document\Fall25\octap-demo-uniqlo
```

## 1. One-time setup

You need Node 24, Podman and cloudflared.

```powershell
npm install
podman machine start
npx supabase start
Copy-Item .env.example .env.local
npx supabase status -o env
```

Open `.env.local` and fill in:

```
SUPABASE_URL=                  # API_URL from the command above
SUPABASE_SERVICE_ROLE_KEY=     # SERVICE_ROLE_KEY from the command above
NEXT_PUBLIC_SHOW_INSPECTOR=true
STORE_URL=http://localhost:3002
```

Leave the three OctaP lines (`NEXT_PUBLIC_OCTAP_ORG_ID`, `OCTAP_API_KEY`, `OCTAP_WEBHOOK_SECRET`) empty; you paste them during the demo.

```powershell
npx supabase migration up
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
npm run build
```

## 2. Before each rehearsal or demo

**Window 1: database, clear the last run**

```powershell
podman machine start
npx supabase start
podman exec supabase_db_octap-demo psql -U postgres -c "truncate orders, octap_ops, octap_webhook_events, customer_emails cascade;"
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
```

`truncate` deletes every order and keeps the products. The next command restores stock. Don't use `npx supabase db reset`.

**Window 2: tunnel (keep it open the whole time)**

```powershell
npm run demo:tunnel
```

Copy the `https://….trycloudflare.com/api/octap/webhook` line. Closing the window or running it again changes the address.

**Window 3: store**

```powershell
npm run build              # only after a code or package change
npm run start -- -p 3002
```

Open `http://localhost:3002`: products show, no sign-in button yet. Allow pop-ups for `localhost:3002`.

## 3. Connect the store to a new organization

Each time, the same Owner account creates a new organization (WF-01, including buying the Starter plan).

1. API keys → Create key → paste into `OCTAP_API_KEY=`.
2. Webhooks → Add endpoint → paste the tunnel address → every event → paste the signing secret into `OCTAP_WEBHOOK_SECRET=`.
3. Settings → Sign-in origins → add `http://localhost:3002` → **Save**.
4. Paste the organization ID into `NEXT_PUBLIC_OCTAP_ORG_ID=` and save the file.
5. Window 3: Ctrl+C, then `npm run start -- -p 3002`.
6. Console → Webhooks → **Send test** (at least 10 seconds apart).

Customer: use a Google account other than the Owner's. In a new organization the customer starts again at 0 points.

## 4. The three orders in the script

Size M, quantity 1. Points assume the rule 1 point = 1 ₫, 1% back.

| Order | Product | Note |
|---|---|---|
| 1 | [m015, 588,000 ₫](http://localhost:3002/products/m015) | 5,880 points, reaches Gold |
| 2 | [b016, 588,000 ₫](http://localhost:3002/products/b016) | Click **Tối đa** (maximum), then **Pay**: one OctaP box confirms the points |
| 3 | [b015, 784,000 ₫](http://localhost:3002/products/b015) | Use the 30,000 ₫ voucher |

- Wait until order 2's points are **confirmed** before getting the voucher.
- Order 3: choose the voucher, then **Pay**; the OctaP box shows again.
- After Cancel in OctaP's box, the order page shows a **Chờ xác nhận OctaP** card (waiting for OctaP): **Ký lại** (sign again) to go on, or **Huỷ** (cancel) to free the points at once.

## 5. After a rehearsal

1. Turn off the webhook of the organization you used.
2. Clear the values of the three OctaP lines in `.env.local`.
3. Sign the customer out, or use a private window for the customer.

To stop everything: Ctrl+C in windows 2 and 3, then `npx supabase stop` and `podman machine stop`.

## 6. Quick fixes

| Symptom | Fix |
|---|---|
| No sign-in button | Organization ID missing, or file not saved, or store not restarted |
| Sign-in shows 403 | Sign-in origins must say exactly `http://localhost:3002`, and Save was clicked |
| Send test shows 503 / 400 | Secret missing or wrong. Paste it again, save, restart |
| Send test shows 502 | The store is not running on port 3002 |
| Send test can't connect | The tunnel is off. Run it again, add a new endpoint, paste the new secret, restart |
| Products don't load | Run window 1 again (first two commands) |
| Port 3002 is busy | Close the old store. Don't change the port |

# Mheshimiwa: Hon. Prince Kipkoech Mutai (MP Ainamoi 2027)

Campaign website and admin panel that collects public perception from the website and from WhatsApp (via Sikika, voice.sikika-ke.co.ke).

## Run locally
```bash
npm install
cp .env.example .env      # then fill in the values
npm run setup             # creates the DB and seeds engagements + a poll
npm run dev -- -p 3100
```
- Site: http://localhost:3100
- Admin: http://localhost:3100/admin (ADMIN_EMAIL / ADMIN_PASSWORD in `.env`)

## What's inside
| Area | Path |
|---|---|
| Landing, About, Engagements, Feedback | `app/(site)/` |
| Admin: dashboard, inbox, WhatsApp replies, polls, engagements, CSV export | `app/admin/` |
| WhatsApp webhook (inbound from Sikika) | `app/api/webhooks/whatsapp/route.ts` |
| Sikika adapter (parse inbound / send outbound) | `lib/sikika.ts` |
| WhatsApp bot menu, poll voting, auto-acknowledgement | `lib/bot.ts` |
| Topic / ward / sentiment auto-tagging (EN + Swahili) | `lib/classify.ts` |

## Sikika WhatsApp setup
1. In Sikika: **WhatsApp → Connected app → "Connected app does everything"**.
2. Webhook URL: `https://<your-domain>/api/webhooks/whatsapp`, with header `X-Webhook-Token: <WEBHOOK_SECRET>`.
3. Set `SIKIKA_API_KEY`, `SIKIKA_API_BASE` and `SIKIKA_SEND_PATH` for outbound replies.
4. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `254739230630`) for the website's WhatsApp buttons.

`lib/sikika.ts` accepts Meta Cloud API payloads and flat `{from, name, text, id}` payloads. Confirm the exact format with Sikika and adjust `parseInbound` / `sendText` if needed.

## Photos
- `public/images/prince.jpg`: hero portrait (falls back to a "PM" monogram).
- `public/images/ruto-handshake.jpg`: overrides the featured UDA photo when present.
- `public/images/leaders/`: gallery photos taken from facebook.com/mutaikp.

## Production
Switch `provider` in `prisma/schema.prisma` to `postgresql`, set `DATABASE_URL`, then run `npm run build && npm start`. The rate limiter is in-memory (per instance).

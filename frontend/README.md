# Wedding Guest & Gift Manager

A lightweight web app for tracking wedding guests and their gift money, in
either **US Dollars** or **Khmer Riel**. Built as a static frontend backed by
a Google Sheet (via Google Apps Script), so each client gets their own
private guest database with no server to host or pay for.

## What's in this folder

```
index.html        Login (Client / Admin)
admin.html         Admin: create client accounts, list them
dashboard.html      Client: live stats + gender chart + recent guests
add-guest.html       Client: add / edit / delete guests, full guest list
report.html         Client: printable report + QR code to the dashboard
css/style.css      All styling (design tokens live at the top as CSS vars)
js/config.js       API_URL + API_KEY for your Apps Script backend
js/api.js          Every call to the backend goes through here
js/auth.js         Session storage + route guarding
js/nav.js          Shared top bar / mobile bottom nav, dark mode toggle
js/icons.js        The line-icon set used everywhere (no emoji)
js/currency.js     USD / KHR formatting and per-currency totals
js/dashboard.js, js/addGuest.js, js/report.js   Page-specific logic
```

There's no `backend/Code.gs` in this archive — it's deployed separately as a
Google Apps Script Web App. `js/config.js` just needs to point at it.

## Setup

1. Deploy your Apps Script backend, copy the Web App URL.
2. Open `js/config.js` and set:
   ```js
   API_URL: "https://script.google.com/macros/s/XXXX/exec",
   API_KEY: "your-api-key",
   ```
3. Log in as Admin, create a client account for each event (username,
   password, event name, and the Google Sheet ID that stores that event's
   guest list).
4. Host the folder anywhere that serves static files (GitHub Pages, Netlify,
   a plain web server, etc.) — there's no build step.

## Currency (USD + Riel)

Cambodian wedding gifts commonly come in both US Dollars and Khmer Riel, so
every guest record now has a `currency` field (`"USD"` or `"KHR"`) alongside
`amount`. When adding or editing a guest, a small toggle next to the amount
field switches between the two. Dashboard and report totals are shown
**separately per currency** ("Total (USD)" and "Total (Riel)") rather than
converted at a guessed exchange rate — that keeps the numbers honest since
rates move and this app doesn't have a live feed for them.

**Backend note:** if your Google Sheet / `Code.gs` were set up before this
change, add a "Currency" column to the sheet and make sure `doGet`/`doPost`
read and return it for each guest row. Existing rows without a currency are
treated as USD automatically, so nothing breaks for past data — you just
won't see a Riel total until at least one guest has one.

## Design notes

- Palette and type (Fraunces + Inter, maroon/gold on warm cream) are drawn
  from Khmer wedding ceremony colors; the thread-and-pearl divider between
  sections nods to the *pkeay pheak*, the cord used in the hand-tying
  ceremony.
- All icons are a small hand-drawn line set in `js/icons.js` — no emoji, so
  the app looks the same on every device instead of depending on whatever
  emoji font the OS ships.
- Tables collapse into stacked cards below 640px instead of scrolling
  sideways, so the guest list is fully usable on a phone at the reception
  desk.
- Dark mode is a CSS custom-property swap (`[data-theme="dark"]`), toggled
  from the top bar and remembered in `localStorage`.

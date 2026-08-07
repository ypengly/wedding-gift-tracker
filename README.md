# wedding-guest-system
v.1
<<<<<<< HEAD
# 💍 Wedding Guest & Gift Management System (SaaS)

A mini SaaS tool for a wedding-service provider (admin) to create accounts for
clients (wedding owners). Each client manages their own guest list and tracks
monetary gifts, with **their own Google Sheet as the database**.

- **Frontend:** static HTML / CSS / vanilla JS (no build step — deploy straight
  to Vercel or Netlify)
- **Backend:** Google Apps Script (acts as both the API and the database layer)
- **Charts:** Chart.js (CDN)

```
wedding-saas/
├── backend/
│   └── Code.gs              ← paste into a Google Apps Script project
├── frontend/
│   ├── index.html            ← login (admin / client)
│   ├── admin.html            ← admin dashboard
│   ├── dashboard.html        ← client dashboard (stats + pie chart)
│   ├── add-guest.html        ← add / edit / delete / search guests
│   ├── report.html           ← full report, print-to-PDF, QR code
│   ├── css/style.css
│   └── js/
│       ├── config.js         ← ⚠️ the only file you must edit
│       ├── api.js
│       ├── auth.js
│       ├── nav.js
│       ├── dashboard.js
│       ├── addGuest.js
│       └── report.js
└── README.md
```

---

## 1. Set up the master "Users" spreadsheet

This one spreadsheet stores the admin's list of client accounts (not guest
data — each client has their own separate sheet for that).

1. Create a new Google Sheet, name it e.g. `WGMS Master`.
2. Rename the first tab to exactly **Users**.
3. Add this header row: `Username | Password | EventName | SheetId | CreatedDate`
4. Copy the spreadsheet's ID from its URL:
   `https://docs.google.com/spreadsheets/d/`**`THIS_PART_IS_THE_ID`**`/edit`

## 2. Deploy the backend (Google Apps Script)

1. Go to [script.google.com](https://script.google.com) → **New project**.
2. Delete the default code and paste in the contents of `backend/Code.gs`.
3. Open **Project Settings** (gear icon) → **Script Properties** → add:

   | Property | Value |
   |---|---|
   | `MASTER_SHEET_ID` | the Sheet ID from step 1 |
   | `API_KEY` | any long random string, e.g. `wgms_9x7...` (this protects your API) |
   | `ADMIN_USERNAME` | your chosen admin login username |
   | `ADMIN_PASSWORD` | your chosen admin login password |

4. Click **Deploy → New deployment**.
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, authorize the requested permissions, and copy the
   **Web app URL** it gives you — you'll need it next.

## 3. Connect the frontend to the backend

Open `frontend/js/config.js` and fill in the two values:

```js
window.APP_CONFIG = {
  API_URL: "https://script.google.com/macros/s/XXXXXXXX/exec",
  API_KEY: "the same string you set as API_KEY in Script Properties",
};
```

That's the only file you need to edit.

## 4. Create a client (guest) sheet — one per wedding

For each client:

1. Create a new Google Sheet for that couple (e.g. `Dara & Sokha Wedding`).
   You do **not** need to add any tabs or headers — the backend automatically
   creates a `Guests` tab with the right columns the first time a guest is added.
2. Copy that sheet's ID from its URL.
3. Log into the app as **admin**, fill in the "Create Client Account" form with
   a username, password, the event name, and this Sheet ID.

The client can now log in with that username/password and will see their own
guest list, dashboard, and reports — completely separate from other clients.

## 5. Deploy the frontend

Because it's static HTML/CSS/JS, you can deploy the `frontend/` folder as-is:

**Vercel**
```
cd frontend
npx vercel --prod
```

**Netlify**
```
cd frontend
npx netlify deploy --prod --dir=.
```

Or just drag-and-drop the `frontend` folder into the Netlify dashboard, or
connect the repo in Vercel and set the project root to `frontend/`.

---

## How the data flows

```
Browser (frontend)
   │  fetch() with API_KEY
   ▼
Google Apps Script Web App  (backend/Code.gs)
   │
   ├─ Users tab in the master sheet   → admin/client accounts
   └─ "Guests" tab in each client's own sheet → that client's guest list
```

- Reads (`getGuests`) use `GET` requests.
- Writes (login, create user, add/edit/delete guest) use `POST` requests with
  `Content-Type: text/plain`, which avoids CORS preflight issues with Apps
  Script (a well-known quirk — Apps Script doesn't handle `OPTIONS` requests).
- Every request includes `apiKey`, which the backend checks against the
  `API_KEY` script property before doing anything else.

## Security notes (read before going live)

- This is a lightweight mini-SaaS suited for small-scale, trusted use (a
  handful of clients). Passwords are stored in plain text in the master
  sheet — fine for an internal tool run by one admin, **not** appropriate if
  you're handling sensitive data at scale.
- For a production-grade version, swap the Users sheet + plain-text passwords
  for **Firebase Authentication** (hashed passwords, real sessions) and
  Firestore for user records, while keeping Apps Script + Google Sheets as
  the guest database if you like that workflow.
- Treat your `API_KEY` like a password — anyone with it can call your API
  (though they'd still need valid client credentials to read guest data, and
  valid admin credentials to create accounts).
- Consider restricting the Apps Script deployment's access or rotating the
  `API_KEY` periodically for extra safety.

## Features included

- Admin login, client account creation, and a table of all client accounts
- Client login scoped to their own Google Sheet
- Add guest with validation (name required, amount must be > 0)
- Guest list table with **search by name**, **edit**, and **delete**
- Dashboard with live totals (guests, male, female, total money) and a
  gender pie chart (Chart.js)
- Report page with the full guest list, chart, **print/export to PDF**
  (via the browser's print dialog), and a **QR code** for quick access
  to the dashboard from another device
- Dark mode toggle (persisted per browser)
- Mobile-friendly layout with a bottom tab bar on small screens

## Troubleshooting

- **"Invalid or missing API key"** — check that `API_KEY` in `config.js`
  exactly matches the `API_KEY` script property.
- **Blank response / JSON parse error** — make sure the Apps Script deployment
  is set to "Execute as: Me" and "Who has access: Anyone", and that you
  copied the `/exec` URL (not `/dev`).
- **"The master sheet needs a tab named 'Users'"** — check the tab name is
  spelled exactly `Users` (case-sensitive) in your master spreadsheet.
- **Guests not appearing** — confirm the client's Sheet ID in the admin form
  matches the sheet you created for them, and that the sheet is accessible
  by the Google account you used to deploy the Apps Script.
=======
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
>>>>>>> 1e1a08b02e21c2a638adf35e83d28103e96f7766

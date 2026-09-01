<div align="center">

# 💍 Wedding Guest & Gift Management System

### A lightweight multi-tenant SaaS for wedding guest lists, gift tracking & event reporting.

**Built for wedding-service providers who need a simple way to manage multiple weddings — with each client's data isolated in their own Google Sheet.**

<br>

[![Live Demo](https://img.shields.io/badge/🌐%20Live%20Demo-Visit%20App-111827?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](#license)
[![Frontend](https://img.shields.io/badge/Frontend-Vanilla%20JS-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=111827)](#)
[![Backend](https://img.shields.io/badge/Backend-Google%20Apps%20Script-4285F4?style=for-the-badge\&logo=google)](#)
[![Database](https://img.shields.io/badge/Database-Google%20Sheets-34A853?style=for-the-badge\&logo=googlesheets\&logoColor=white)](#)

<br>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:111827,50:374151,100:6B7280&height=120&section=footer" width="100%" />

</div>

---

## ✨ Overview

**Wedding Guest & Gift Management System (WGMS)** is a mini SaaS platform designed for wedding-service providers.

Instead of maintaining one large database, every wedding gets its **own Google Spreadsheet**, while a central **Master Sheet** manages client accounts.

```text
                    ┌──────────────────────┐
                    │     Admin Portal     │
                    │  Manage Client Apps  │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Master Google      │
                    │       Sheet          │
                    │      Users tab       │
                    └──────────┬───────────┘
                               │
                ┌──────────────┼──────────────┐
                ▼              ▼              ▼
          ┌──────────┐   ┌──────────┐   ┌──────────┐
          │ Wedding A│   │ Wedding B│   │ Wedding C│
          │  Sheet   │   │  Sheet   │   │  Sheet   │
          └──────────┘   └──────────┘   └──────────┘
```

Each client can only access their own wedding data.

### 🎯 The goal

Keep the system:

* **Simple** — no database server required
* **Cheap** — Google Sheets + Apps Script
* **Portable** — static frontend
* **Multi-tenant** — each wedding has isolated data
* **Easy to operate** — suitable for small wedding-service businesses

---

# 🚀 Features

<table>
<tr>
<td width="50%">

### 👨‍💼 Admin Portal

Create and manage wedding client accounts.

* Create client accounts
* Assign wedding event
* Connect Google Sheet
* View all registered clients
* Centralized account management

</td>
<td width="50%">

### 💍 Client Dashboard

Each wedding gets its own private workspace.

* Guest statistics
* Gender breakdown
* Total gift amount
* Guest count
* Live Google Sheet data

</td>
</tr>

<tr>
<td>

### 👥 Guest Management

Manage the complete wedding guest list.

* Add guests
* Edit guests
* Delete guests
* Search by name
* Input validation
* Automatic Google Sheet storage

</td>
<td>

### 📊 Reports & Analytics

Turn raw guest data into useful information.

* Full guest report
* Total guests
* Male / female breakdown
* Total monetary gifts
* Interactive Chart.js visualization
* Print-friendly report

</td>
</tr>

<tr>
<td>

### 🖨️ Print & PDF

Create a printable wedding report.

* Browser print dialog
* Export to PDF
* Print-friendly layout
* Clean report formatting

</td>
<td>

### 📱 Mobile Friendly

Designed to work on phones as well as desktops.

* Responsive layout
* Mobile navigation
* Bottom tab bar
* Touch-friendly controls
* Dark mode

</td>
</tr>
</table>

---

# 🖼️ Screenshots

> Replace the placeholders below with screenshots from your deployed application.

### 🔐 Login

```text
┌────────────────────────────────────────────────────────────┐
│                                                            │
│                         💍 WGMS                            │
│                                                            │
│              Wedding Guest Management System               │
│                                                            │
│              ┌──────────────────────────────┐              │
│              │ Username                     │              │
│              └──────────────────────────────┘              │
│                                                            │
│              ┌──────────────────────────────┐              │
│              │ Password                     │              │
│              └──────────────────────────────┘              │
│                                                            │
│                    [       LOGIN       ]                   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

📸 **Screenshot:** `docs/screenshots/login.png`

---

### 📊 Client Dashboard

📸 **Screenshot:** `docs/screenshots/dashboard.png`

*Show your total guests, gender distribution, and total gift amount here.*

---

### 👥 Guest Management

📸 **Screenshot:** `docs/screenshots/guests.png`

*Show the guest table, search, edit, and delete actions here.*

---

### 📄 Reports

📸 **Screenshot:** `docs/screenshots/report.png`

*Show the printable report and QR code here.*

---

# 🎬 Demo

> Add your demo URL or GIF here.

<div align="center">

### ▶️ Live Demo

**[Open Wedding Guest Management System →](#)**

<br>

`Replace this section with a GIF or short screen recording.`

</div>

---

# 🧩 Tech Stack

| Layer             | Technology                        |
| ----------------- | --------------------------------- |
| 🎨 Frontend       | HTML5, CSS3, Vanilla JavaScript   |
| ⚙️ Backend        | Google Apps Script                |
| 🗄️ Database      | Google Sheets                     |
| 📊 Charts         | Chart.js                          |
| 🔗 API            | Google Apps Script Web App        |
| 📱 UI             | Responsive CSS                    |
| 🚀 Hosting        | Vercel / Netlify                  |
| 🔐 Authentication | Custom lightweight authentication |

### Why this stack?

The project intentionally avoids frameworks and traditional databases.

That means you can deploy the frontend as static files and use Google's infrastructure for the backend and storage.

**No Node.js server.
No SQL database.
No hosting backend.
No build pipeline.**

---

# 🏗️ Architecture

```text
┌──────────────────────────────────────────────┐
│                 CLIENT DEVICE                │
│                                              │
│       HTML + CSS + Vanilla JavaScript        │
└──────────────────────┬───────────────────────┘
                       │
                       │ HTTPS
                       ▼
┌──────────────────────────────────────────────┐
│          GOOGLE APPS SCRIPT WEB APP          │
│                                              │
│  ┌────────────┐  ┌────────────┐              │
│  │ Auth       │  │ API        │              │
│  │ Validation │  │ Operations │              │
│  └────────────┘  └────────────┘              │
└───────────────┬──────────────────┬───────────┘
                │                  │
                ▼                  ▼
       ┌────────────────┐  ┌──────────────────┐
       │ Master Sheet   │  │ Client Sheet    │
       │                │  │                  │
       │ Users          │  │ Guests           │
       │ Accounts       │  │ Guest Data       │
       └────────────────┘  └──────────────────┘
```

---

# 📁 Project Structure

```text
wedding-saas/
│
├── backend/
│   └── Code.gs
│
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── dashboard.html
│   ├── add-guest.html
│   ├── report.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       ├── config.js
│       ├── api.js
│       ├── auth.js
│       ├── nav.js
│       ├── dashboard.js
│       ├── addGuest.js
│       └── report.js
│
└── README.md
```

---

# ⚡ Quick Start

## 1. Create the Master Google Sheet

Create a Google Spreadsheet, for example:

```text
WGMS Master
```

Rename the first tab:

```text
Users
```

Add the following headers:

| Username | Password | EventName | SheetId | CreatedDate |
| -------- | -------- | --------- | ------- | ----------- |

Copy the Spreadsheet ID from its URL:

```text
https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
```

---

## 2. Configure Google Apps Script

Go to:

**Google Apps Script → New Project**

Paste:

```text
backend/Code.gs
```

into the project.

Then open:

**Project Settings → Script Properties**

Add:

| Property          | Value                |
| ----------------- | -------------------- |
| `MASTER_SHEET_ID` | Your Master Sheet ID |
| `API_KEY`         | A long random secret |
| `ADMIN_USERNAME`  | Your admin username  |
| `ADMIN_PASSWORD`  | Your admin password  |

Example:

```text
MASTER_SHEET_ID = 1AbCdEfGh...
API_KEY = wgms_9x7_random_secret...
ADMIN_USERNAME = admin
ADMIN_PASSWORD = your_password
```

---

## 3. Deploy the Backend

In Google Apps Script:

```text
Deploy
   ↓
New deployment
   ↓
Web app
```

Configure:

```text
Execute as: Me
Who has access: Anyone
```

Deploy and copy the generated Web App URL.

It should look similar to:

```text
https://script.google.com/macros/s/XXXXXXXXXXXX/exec
```

> ⚠️ Make sure you use `/exec`, not `/dev`.

---

# 🔌 4. Configure the Frontend

Open:

```text
frontend/js/config.js
```

Set:

```js
window.APP_CONFIG = {
  API_URL: "https://script.google.com/macros/s/XXXXXXXXXXXX/exec",
  API_KEY: "your_api_key",
};
```

### That's it.

`config.js` is intentionally the **only frontend configuration file** you need to edit.

---

# 💍 5. Create a Wedding Client

For every wedding, create a separate Google Sheet.

Example:

```text
Dara & Sokha Wedding
```

You don't need to manually create any tabs.

The backend automatically creates:

```text
Guests
```

when the first guest is added.

Copy the Sheet ID and log into the application as an admin.

Create the client account:

```text
Username: dara_sokha
Password: ********
Event: Dara & Sokha Wedding
Sheet ID: 1AbCdEf...
```

The client can now log in and manage their wedding.

---

# 🚀 6. Deploy the Frontend

The frontend is completely static.

## Vercel

```bash
cd frontend
npx vercel --prod
```

## Netlify

```bash
cd frontend
npx netlify deploy --prod --dir=.
```

Or simply drag the `frontend/` folder into Netlify.

### Recommended

```text
Frontend → Vercel / Netlify
Backend  → Google Apps Script
Database → Google Sheets
```

---

# 🔄 Data Flow

### Authentication

```text
User
  │
  ▼
Login Form
  │
  ▼
Google Apps Script
  │
  ▼
Master Sheet / Users
  │
  ▼
Validate credentials
  │
  ▼
Client session
```

### Guest Management

```text
Client
  │
  ▼
Add / Edit / Delete Guest
  │
  ▼
Apps Script API
  │
  ▼
Client's Sheet ID
  │
  ▼
Guests tab
```

Each client is scoped to their own `SheetId`.

```text
Client A ───────► Wedding A Sheet
Client B ───────► Wedding B Sheet
Client C ───────► Wedding C Sheet
```

Clients never need to interact directly with another client's sheet.

---

# 🔐 API Design

The application uses two request types.

### GET

Used for read operations such as:

```text
getGuests
```

### POST

Used for write operations such as:

```text
login
createUser
addGuest
updateGuest
deleteGuest
```

POST requests use:

```http
Content-Type: text/plain
```

This avoids the CORS preflight issue commonly encountered when calling Google Apps Script Web Apps from browser JavaScript.

Every request also contains the configured API key.

---

# 📊 Dashboard

The client dashboard provides a quick overview of their wedding.

### Key metrics

```text
┌──────────────┐ ┌──────────────┐
│ 👥 Guests    │ │ 💰 Gifts     │
│     248      │ │  $12,450     │
└──────────────┘ └──────────────┘

┌──────────────┐ ┌──────────────┐
│ 👨 Male      │ │ 👩 Female    │
│     126      │ │     122      │
└──────────────┘ └──────────────┘
```

The gender distribution is visualized using **Chart.js**.

---

# 📱 Responsive Experience

WGMS is designed for real-world event use where staff may manage guests from their phones.

### Desktop

```text
┌─────────────────────────────────────────────────────┐
│ Logo        Dashboard   Guests   Reports     Logout │
├─────────────────────────────────────────────────────┤
│                                                     │
│                    Dashboard                        │
│                                                     │
│       Guests       Gifts       Male       Female    │
│                                                     │
│                   📊 Chart                          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Mobile

```text
┌──────────────────────┐
│       💍 WGMS        │
│                      │
│  👥 248 Guests       │
│  💰 $12,450          │
│                      │
│       📊 Chart       │
│                      │
├──────────────────────┤
│ 🏠     👥    📄    ⚙️ │
└──────────────────────┘
```

---

# 🌓 Dark Mode

A built-in dark mode can be toggled from the interface.

The preference is persisted locally in the browser, so users don't need to switch it every time they return.

---

# 📄 Reports

The report page provides:

* Complete guest list
* Guest statistics
* Gift totals
* Gender chart
* QR code
* Print-friendly layout

### PDF Export

No external PDF server is required.

Simply use:

```text
Print → Save as PDF
```

from the browser.

---

# 📱 QR Code

The report page includes a QR code that can be used to quickly open the dashboard from another device.

This is useful during weddings when staff need to move between phones or tablets.

---

# 🔒 Security

> **Important:** WGMS is designed as a lightweight system for small-scale, trusted environments.

The current implementation stores passwords in the Master Sheet.

This is convenient for an internal wedding-service workflow, but it is **not recommended for a production SaaS handling sensitive information at scale**.

### Current security model

```text
API Key
   +
Admin / Client Credentials
   +
Client → SheetId Isolation
```

### Important considerations

* Never expose your API key publicly if possible.
* Use a strong random API key.
* Use strong admin credentials.
* Restrict access to your Google Sheets.
* Rotate credentials periodically.
* Do not use this architecture for high-security applications.

---

# 🛡️ Production Upgrade Path

If WGMS grows beyond a small trusted deployment, consider replacing authentication with:

```text
Firebase Authentication
        │
        ▼
   Secure Sessions
        │
        ▼
     Firestore
        │
        ▼
   User Management
```

Google Sheets can still remain the guest-data workflow if that is important to the business.

A future architecture could look like:

```text
             ┌───────────────┐
             │   Frontend    │
             │ Vercel/Netlify│
             └───────┬───────┘
                     │
                     ▼
          ┌─────────────────────┐
          │ Firebase Auth       │
          │ Secure Sessions     │
          └──────────┬──────────┘
                     │
                     ▼
          ┌─────────────────────┐
          │ Application Backend │
          └──────────┬──────────┘
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
     Firestore             Google Sheets
   User metadata            Guest workflow
```

---

# 🐛 Troubleshooting

### ❌ Invalid or missing API key

Verify that:

```text
config.js
```

contains exactly the same API key configured in Apps Script Script Properties.

---

### ❌ Blank response / JSON parse error

Check:

```text
Execute as: Me
Who has access: Anyone
```

Also make sure you're using:

```text
/exec
```

instead of:

```text
/dev
```

---

### ❌ Master sheet error

If you see:

```text
The master sheet needs a tab named 'Users'
```

make sure the first tab is named exactly:

```text
Users
```

Capitalization matters.

---

### ❌ Guests aren't appearing

Verify:

1. The client's `SheetId` is correct.
2. The Sheet ID belongs to the intended wedding spreadsheet.
3. The Google account running the Apps Script has access to the spreadsheet.
4. The `Guests` tab was created successfully.

---

# 🗺️ Roadmap

* [x] Admin authentication
* [x] Client accounts
* [x] Multi-wedding data isolation
* [x] Guest CRUD
* [x] Guest search
* [x] Gift tracking
* [x] Dashboard statistics
* [x] Gender chart
* [x] Printable reports
* [x] QR code
* [x] Dark mode
* [x] Mobile navigation

### Planned

* [ ] Secure password hashing
* [ ] Firebase Authentication
* [ ] Guest import/export
* [ ] Excel/CSV export
* [ ] Multiple event types
* [ ] Staff accounts
* [ ] Role-based permissions
* [ ] Audit logs
* [ ] Wedding invitation management
* [ ] Real-time updates
* [ ] Custom branding per wedding
* [ ] Subscription/billing system

---

# 🤝 Contributing

Contributions are welcome.

```bash
# Fork the repository

git clone https://github.com/YOUR_USERNAME/wedding-saas.git

cd wedding-saas

# Make your changes

git checkout -b feature/my-feature

git add .

git commit -m "feat: add my feature"

git push origin feature/my-feature
```

Then open a Pull Request.

### Contribution ideas

* Improve the UI/UX
* Add new dashboard metrics
* Improve mobile responsiveness
* Add export formats
* Improve authentication
* Add automated tests
* Improve documentation

---

# 📜 License

This project is released under the **MIT License**.

You are free to:

* Use it
* Modify it
* Distribute it
* Build commercial projects with it

See `LICENSE` for the full license text.

---

# 💙 Built With

<div align="center">

**HTML · CSS · JavaScript · Google Apps Script · Google Sheets · Chart.js**

<br>

Made with 💻 and curiosity.

<br>

### 💍 Wedding Guest & Gift Management System

**Simple enough for a small wedding business.
Powerful enough to grow with it.**

</div>

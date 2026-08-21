# 🎯 Sales Choreography Agent

> An AI-assisted daily huddle system that turns raw sales data into dashboards, rule-based coaching recommendations, and an auto-generated huddle script — in seconds.

![Status](https://img.shields.io/badge/status-active-success)
![Frontend](https://img.shields.io/badge/frontend-React-61DAFB)
![Data](https://img.shields.io/badge/data-CSV%20%2F%20Excel-217346)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📌 The Problem

Every sales team runs a daily huddle — a short standup where the manager reviews yesterday's numbers, calls out who's behind, and tells each rep what to focus on today.

Doing this manually every single day means:
- Opening Excel/CRM and manually comparing numbers against targets
- Mentally tracking which deals are stuck and for how long
- Deciding, rep by rep, what feedback to give
- Writing it all up into something coherent to say out loud

This is repetitive, time-consuming, and inconsistent — a manager under pressure can easily miss a rep who's quietly falling behind.

## 💡 The Solution

**Sales Choreography Agent** takes a sales team's daily activity data (uploaded as a CSV/Excel file) and instantly produces:

1. **A live dashboard** — team pipeline vs. target, attainment %, deals closed, and a per-seller breakdown
2. **Rule-based recommendations** — automatic coaching cues per rep (stuck deals to escalate, pipeline gaps to close, call volume to increase)
3. **An auto-generated huddle script** — a ready-to-read morning brief the manager can open the meeting with, no prep required

No manual number-crunching. No forgetting who needs help. Just upload the day's file and walk into the huddle ready.

---

## ✨ Features

- 📂 **Drag-and-drop CSV/Excel upload** — built for the reality that this data changes every day
- 📊 **Interactive dashboard** — pipeline vs. target chart, color-coded attainment, team scoreboard
- 🧠 **Rule-based recommendation engine** — flags stuck deals, under-target pipelines, and low call volume automatically
- 📝 **Auto-generated huddle script** — natural-language morning brief, one click to copy
- ⚠️ **Graceful validation** — clear, specific error messages if uploaded data is missing fields or malformed, instead of silent failure
- 🔄 **Fully daily-refreshable** — one click to load a new file, no stale data carried over
- 📱 **Responsive design** — works cleanly on desktop and mobile

---

## 🖼️ Screenshots

| Dashboard | Team Scoreboard |
|---|---|
| Pipeline vs. target, attainment, live metrics | Per-seller call activity, pipeline, and attainment at a glance |

| Recommendations | Huddle Script |
|---|---|
| Rule-based coaching cues per seller | Auto-composed morning brief, ready to read out loud |

> *(Add your screenshots to a `/screenshots` folder and reference them here, e.g. `![Dashboard](./screenshots/dashboard.png)`)*

---

## 🏗️ How It Works

```
Daily CSV/Excel upload
        │
        ▼
  Parse & validate
  (PapaParse / SheetJS)
        │
        ▼
   Rule engine
  (attainment %, stuck-deal days,
   call volume vs. team average)
        │
        ├──▶ Dashboard (charts + scoreboard)
        ├──▶ Recommendations (per-seller cues)
        └──▶ Huddle Script (auto-generated brief)
```

All processing happens **client-side** — no backend, no database. Upload a file, get instant output.

---

## 📋 Expected Data Format

The uploaded file should have one row per seller, with these columns:

| Column | Type | Example |
|---|---|---|
| `seller_name` | text | Ravi Kumar |
| `calls_made` | number | 9 |
| `target` | number | 300000 |
| `pipeline_value` | number | 310000 |
| `deals_closed` | number | 1 |
| `days_deal_stuck` | number | 2 |
| `last_activity` | text | Follow-up call with Meridian Co. |

A sample template is downloadable directly from the app's upload screen.

---

## 🛠️ Tech Stack

- **React** (functional components, hooks)
- **Recharts** — dashboard visualizations
- **PapaParse** — CSV parsing
- **SheetJS (xlsx)** — Excel parsing
- **Lucide React** — icons

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/<your-username>/sales-choreography-agent.git
cd sales-choreography-agent

# Install dependencies
npm install

# Run locally
npm start
```

Open the app, upload the sample CSV (or your own file in the format above), and the dashboard, recommendations, and huddle script generate instantly.

---

## 🗺️ Roadmap

- [ ] LLM-generated recommendations from free-text call notes / CRM comments (not just structured numbers)
- [ ] Direct CRM integration (Salesforce, HubSpot, Zoho) instead of manual file upload
- [ ] Historical trend tracking across multiple days/weeks
- [ ] Manager-configurable recommendation thresholds
- [ ] Export huddle script as PDF / send via Slack or email automatically

---

## 👤 Author

Built by **Mekapothula Ashok Reddy** as a sales-ops automation project.


---

## 📄 License

This project is licensed under the MIT License.

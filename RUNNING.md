# Sales Choreography Agent

A client-side React + Vite dashboard for turning a daily seller CSV or XLSX file into a focused sales huddle.

## First-time setup

1. Install Node.js LTS from [nodejs.org](https://nodejs.org/) if it is not already installed.
2. Open PowerShell.
3. Go to the project folder:

   ```powershell
   cd "C:\Users\ashok reddy\OneDrive\Desktop\Projects-In Talent-Smart\ Dead line project"
   ```

4. Install the project packages:

   ```powershell
   npm install
   ```

5. Start the local website:

   ```powershell
   npm run dev
   ```

6. Open the URL printed by Vite, usually `http://localhost:5173/`.

## Daily app flow

1. Open the local website.
2. On the upload screen, drag in the day's `.csv` or `.xlsx` file, or click the upload area to browse for it.
3. The file must contain one row per seller and these columns:

   ```text
   seller_name,calls_made,target,pipeline_value,deals_closed,days_deal_stuck,last_activity
   ```

4. The app validates the file in the browser. If a column is missing or a value is invalid, the upload screen explains the row and column that need attention.
5. After a successful upload, the Dashboard opens automatically and shows the uploaded seller count and filename.
6. Use the Dashboard, Recommendations, and Huddle Script tabs for the morning huddle.
7. Use **Upload new file** in the top corner to replace the current day's numbers.

The app accepts currency symbols and commas in numeric values, such as `$180,000`. Use **Download sample template** on the upload screen for a ready-to-fill CSV example.

## What each tab does

- **Dashboard**: team attainment, total pipeline, deals closed, pipeline-versus-target chart, and seller scoreboard.
- **Recommendations**: unchanged rule-based coaching logic for stuck deals, pipeline coverage, and below-average calls.
- **Huddle Script**: generated team pulse, top performer, attention items, and focus areas with a copy button.

## After restarting the PC

The project files and installed packages remain in the project folder. Start the app again with:

```powershell
cd "C:\Users\ashok reddy\OneDrive\Desktop\Projects-In Talent-Smart\ Dead line project"
npm run dev
```

Open the local URL shown in the terminal. Keep the PowerShell window open while using the app. Press `Ctrl+C` to stop the server.

## Production build and preview

Build the app:

```powershell
npm run build
```

Preview the production build locally:

```powershell
npm run preview
```

## Data and privacy behavior

Everything is parsed and calculated in the browser. No backend or database is used. Uploaded data is not saved permanently; refreshing the page starts a new upload session.

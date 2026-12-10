# NIT IIT Non-Teaching Jobs

A simple static website listing non-teaching vacancies at IITs and NITs.
No build step, no database, no server needed.

## Run it on your computer

Double-click `index.html`. That's it.

(Optional, to behave like a real server: run `python -m http.server 8000` in this
folder and open http://localhost:8000.)

## Connect the Google Sheet (data entry, no Python needed)

You type vacancies into a Google Sheet. The website reads the sheet every time
someone opens the page, so a new row appears on the site within a few minutes.

1. In Google Sheets, create a new sheet and import `sheet-template.csv`
   (File > Import > Upload). The first row must keep these column names:
   `id, institute, type, state, post, category, qualification, vacancies, postedOn, lastDate, link, ageLimit, payScale, selection, fee, howToApply, notes, show`
2. Fill one row per vacancy. Dates as `2026-12-31` or `31/12/2026`.
   `type` is IIT or NIT. Put `no` in `show` to hide a row without deleting it.
   Rows missing institute, post or lastDate are ignored.
   `ageLimit, payScale, selection, fee, howToApply, notes` are optional. They fill the
   vacancy's own page, and any left empty are simply not shown. Press Alt+Enter in a
   cell to write several lines.
   `id` is optional. Leave it empty and a web address is made from institute + post + last
   date. If you want a vacancy's page link to stay fixed even after you edit its last date,
   give it an id such as `iit-bombay-jr-assistant-2026`.
3. Publish it: **File > Share > Publish to web**. Choose the sheet tab, choose
   **Comma-separated values (.csv)**, click **Publish**, and copy the link.
4. Open `config.js` and paste the link between the quotes:
   `window.SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/.../pub?output=csv";`
5. Commit and push to GitHub. From now on you only edit the sheet.

Notes:
- Anyone with the link can read a published sheet, so keep only public vacancy info in it.
- Google can take a few minutes to refresh the published CSV after you edit.
- If the sheet link is empty, the site shows the sample data in `data/vacancies.js`.

## Add or edit vacancies (without the sheet)

Open `data/vacancies.js` and add an entry to the list. Each entry needs the
institute, post, qualification, last date and the **official notification link**.

The 8 entries now in the file are **sample data** (marked `sample: true`) with
placeholder links. Delete them and add real, verified vacancies before publishing.

Checklist before adding a listing:
1. Open the institute's own recruitment page and confirm the notice exists.
2. Copy the last date exactly as written.
3. Link to the official notice, not to another website.

## Put it on GitHub

```bash
git init
git add .
git commit -m "First version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nit-iit-jobs.git
git push -u origin main
```

## Publish free with GitHub Pages

1. On GitHub open the repository, then **Settings > Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. After a minute the site is live at `https://YOUR-USERNAME.github.io/nit-iit-jobs/`.
4. To use your own domain later, add it in the same Pages settings.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `style.css` | Look and feel (works in light and dark mode) |
| `app.js` | Home page: filters, search, closing-soon logic |
| `detail.html`, `detail.js` | One page per vacancy (eligibility, selection, how to apply) |
| `common.js` | Shared code: sheet loading, dates, links |
| `config.js` | Where you paste the Google Sheet link |
| `sheet-template.csv` | Column headings and 2 example rows to import into your sheet |
| `data/vacancies.js` | Sample data, used only when no sheet link is set |

## Ideas for next versions

- Telegram / WhatsApp / email alerts
- Archive of past recruitments
- AdSense and affiliate slots once there is traffic

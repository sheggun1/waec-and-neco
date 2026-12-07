# GTMC WAEC & NECO Registration Portal

A standalone registration application for Greater Tomorrow Model College, Ado-Ekiti. It uses Google Apps Script, Google Sheets and Google Drive. It is separate from the GTMC school portal.

## Files
- `Code.gs` — server-side registration, student database, authentication and spreadsheet setup.
- `index.html` — mobile-friendly student/parent registration form and administrator dashboard.

## Installation
1. Open [Google Apps Script](https://script.google.com/) and create a new **standalone** project named `GTMC WAEC NECO Registration`.
2. Copy this repository's `Code.gs` into the Apps Script editor.
3. Add an HTML file named exactly `index` and copy `index.html` into it.
4. Save. Select `setupSystem` and run it once. Approve the Google Sheets and Drive permissions.
5. In **Project Settings → Script Properties**, change `ADMIN_PASSWORD` to a strong private password. The initial setup value is `ChangeMe-2027!`; do not deploy with that password.
6. Deploy → New deployment → Web app. Choose **Execute as: Me** and **Who has access: Anyone**.
7. Copy the deployed web-app URL and share it with the intended parents/students.

## School administration
1. Open the web-app URL and select **Administrator**.
2. Sign in with the Script Property password.
3. Add the school's students to the Student Database. Active students appear in the public registration form.
4. Review submitted applications, update their status and add an administrator note. Export registrations as CSV when needed.

## Data created
The setup creates a Google spreadsheet named `GTMC WAEC NECO Registration Database` with:
- `Students`
- `Registrations`
- `Settings`

It also creates a Drive folder for passport photographs. The spreadsheet and uploaded photographs are owned by the Google account that runs the setup.

## Important
- This application collects candidate information for the school's review and registration preparation. It does **not** register candidates directly with WAEC or NECO.
- Confirm the correct subject combinations, candidate requirements, registration windows and official procedures with the examination bodies before final submission.
- The public form displays active student names, admission numbers and class/arm so students can identify themselves. Anyone with the public link may be able to view that limited list; distribute the link appropriately.
- Restrict access to the Apps Script project, spreadsheet and Drive folder to authorized school staff.
- The passport photo limit is 2 MB. Use JPG, PNG or WebP.
- After editing Apps Script code, deploy a new version through **Deploy → Manage deployments → Edit → New version → Deploy**.

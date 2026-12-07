# GTMC WAEC & NECO Registration Portal

Standalone registration system for Greater Tomorrow Model College, Ado-Ekiti.

## Hosting architecture
- **Frontend:** GitHub Pages (index.html)
- **Backend:** Google Apps Script Web App (Code.gs)
- **Database:** Google Sheets
- **Uploads:** Google Drive

The GitHub Pages frontend communicates with Apps Script through the JSON API. It does not use google.script.run.

## Backend setup / update
1. Open the existing Google Apps Script project connected to the deployment URL configured in index.html.
2. Replace its Code.gs with the latest Code.gs in this repository.
3. Keep the existing Script Properties, spreadsheet ID, Drive folder ID and admin password. Do not run setup again if the database has already been initialized.
4. Save, then choose Deploy → Manage deployments → Edit → New version → Deploy.
5. The deployment must run as Me and be accessible to Anyone.
6. Open the deployment URL once to confirm that the web app is deployed. The GitHub frontend uses this same URL.

For a fresh installation only: run setupSystem() once, authorize Sheets and Drive access, then set a strong ADMIN_PASSWORD in Script Properties before deployment. The initial setup password is ChangeMe-2027!; change it.

## Enable GitHub Pages
1. Open the repository on GitHub.
2. Go to Settings → Pages.
3. Under Build and deployment, select Deploy from a branch.
4. Select branch main and folder /(root), then Save.
5. Wait for GitHub Pages to publish. The public URL will be:
https://sheggun1.github.io/waec-and-neco/

## Included features
- Public candidate registration using the admin-managed student list
- Mandatory 11-digit NIN and NIN slip image upload (JPG, PNG or WebP, max 2 MB)
- WAEC as the default examination selection in the current public form
- Compulsory subjects automatically included: English Language, General Mathematics, Livestock Farming, Citizenship and Heritage Studies, Digital Technologies
- Science, Arts and Commercial elective groups
- Admin sign-in, student management, registration review, status updates and CSV export

## Important
- This portal collects information for school verification and registration preparation. It does not register candidates directly with WAEC or NECO.
- Confirm official subject requirements and examination procedures before final submission.
- Keep the Apps Script project, spreadsheet and Drive folder restricted to authorized school staff.
- After every Apps Script code change, deploy a new version of the web app.
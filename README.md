# IMEDIN Dashboard — Frontend

Quick start
1. Deploy the Apps Script backend in [imedin-backend-README.md] and copy the Web App URL.
2. Open `imedin-dashboard-frontend/app.js` and set `API_BASE_URL` to your Apps Script Web App URL.
3. Serve the `imedin-dashboard-frontend` folder (GitHub Pages or static host). For quick local test, open `index.html` in browser (camera requires HTTPS for QR scanning).

Notes
- The frontend uses Leaflet (OpenStreetMap) and Html5Qrcode (for scanning barcodes/QR of serial numbers).
- For full CRUD and secure auth, update Apps Script to verify token on protected endpoints.

XLSX import
- The UI supports importing `.xlsx` or `.csv` files. The frontend parses `.xlsx` (SheetJS) into CSV and sends it to the Apps Script `importCSV` endpoint.

Deploy to GitHub Pages
1. Create a new GitHub repository and push the `imedin-dashboard-frontend` folder.
2. In the repository settings → Pages, set the source to `main` branch and folder `/ (root)` or `/imedin-dashboard-frontend` depending on where you placed files.
3. Alternatively add the included GitHub Actions workflow to automatically publish the `imedin-dashboard-frontend` folder to Pages on push to `main` (see `.github/workflows/pages.yml`).

Apps Script deployment notes
- Deploy Apps Script as a Web App and copy the Web App URL into `app.js` (`API_BASE_URL`).
- Ensure Apps Script has Drive and Mail scopes if you use exports and email alerts.

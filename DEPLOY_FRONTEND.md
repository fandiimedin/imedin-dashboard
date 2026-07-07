Frontend Deployment to GitHub Pages

1) Prepare repo
- Create a GitHub repository (e.g., `imedin-dashboard`).
- Copy the folder `imedin-dashboard-frontend` into the repo root.

2) Set API base URL
- Open `imedin-dashboard-frontend/app.js` and set `API_BASE_URL` to your Apps Script Web App URL.

3) Commit & push
```bash
git init
git add .
git commit -m "Initial IMEDIN frontend"
git remote add origin git@github.com:YOURNAME/imedin-dashboard.git
git branch -M main
git push -u origin main
```

4) Enable GitHub Pages
- Option A (manual): In repo Settings → Pages, choose branch `main` and folder `/ (root)` or `/imedin-dashboard-frontend` depending on layout.
- Option B (Action): We included `.github/workflows/pages.yml` which publishes the `imedin-dashboard-frontend` folder on push to `main` using `peaceiris/actions-gh-pages`.

5) Test
- After Pages publishes, open the site (HTTPS). Test:
  - Login (use seeded Admin credentials).
  - QR scanning (camera access requires HTTPS and browser permission).
  - XLSX import and CSV import.

6) Custom domain
- Add `CNAME` file to repo root with your domain and configure DNS as per GitHub Pages docs.

*** End ***

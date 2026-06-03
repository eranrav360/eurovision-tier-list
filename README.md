# Eurovision Tier List

Drag-and-drop tier list app for Eurovision songs. Filter by year, country, or random selection and rank songs into S–F tiers.

## Prerequisites

- Node.js 18+
- (Server) pm2, nginx

## Local development (Windows)

```bash
cp .env.example .env
# Edit .env: set MEDIA_DIR=C:\Users\user\Eurovision_All_Years

npm install
npm run scan        # generates data/songs.json
npm run server      # start Express API on :3001 (separate terminal)
npm run dev         # start Vite dev server on :5173
```

Open http://localhost:5173 — Vite proxies `/api/` and `/media/` to the Express server.

## First deploy to Ubuntu server

1. **Copy media files to server:**
   ```bash
   rsync -avz --progress "C:/Users/user/Eurovision_All_Years/" user@your-server:/var/www/eurovision/media/
   ```

2. **Clone repo and configure:**
   ```bash
   git clone https://github.com/eranrav360/eurovision-tier-list.git /var/www/eurovision
   cd /var/www/eurovision
   ```

3. **Run deploy script:**
   ```bash
   bash deploy/deploy.sh
   ```

4. **Set up nginx:**
   ```bash
   sudo cp deploy/eurovision.nginx.conf /etc/nginx/sites-available/eurovision
   sudo ln -s /etc/nginx/sites-available/eurovision /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```

## Updating

```bash
# Push from Windows:
git push origin main

# On the server:
bash /var/www/eurovision/deploy/deploy.sh
```

## File name format

```
{YEAR} - {TITLE} - {ARTIST} - {COUNTRY}.{ext}
```
Example: `1971 - Goeie morgen, morgen - Lily Castel and Jacques Raymond - Belgium.mp3`

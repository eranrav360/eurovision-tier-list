#!/bin/bash
set -e
cd /var/www/eurovision
git pull origin main
npm install
node scripts/scan-media.js
npm run build
pm2 restart eurovision-api || pm2 start ecosystem.config.js
echo "Deploy complete."

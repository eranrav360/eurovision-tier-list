#!/bin/bash
set -e
cd /var/www/eurovision
git pull origin main
npm install
npm run build
pm2 restart eurovision-api || pm2 start ecosystem.config.cjs
echo "Deploy complete."

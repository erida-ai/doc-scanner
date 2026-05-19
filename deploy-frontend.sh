#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "▶ Build frontend..."
cd "$ROOT/frontend" && npm run build

echo "▶ Deploy to Firebase Hosting..."
cd "$ROOT" && firebase deploy --only hosting

echo "✔ Frontend деплойнат → https://erida-tools.web.app"

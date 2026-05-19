#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

# Зарежда .env ако съществува
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "▶ Инсталирам Python зависимости..."
pip install -q -r requirements.txt

echo "▶ Инсталирам Node.js зависимости..."
cd frontend && npm install --silent && cd ..

echo "▶ Билдвам React frontend..."
cd frontend && npm run build && cd ..

echo "▶ Стартирам backend на http://localhost:8000 ..."
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload

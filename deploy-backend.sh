#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

PROJECT=$(gcloud config get-value project 2>/dev/null)
IMAGE="europe-west1-docker.pkg.dev/${PROJECT}/virtual-archive/app:latest"
SERVICE="virtual-archive"
REGION="europe-west1"

echo "▶ Конфигурирам Docker auth..."
gcloud auth configure-docker europe-west1-docker.pkg.dev --quiet

echo "▶ Build Docker образ (linux/amd64)..."
docker buildx build --platform linux/amd64 -t "$IMAGE" --push "$ROOT"

echo "▶ Публикувам нова ревизия в Cloud Run..."
gcloud run deploy "$SERVICE" \
  --image "$IMAGE" \
  --region "$REGION" \
  --quiet

echo "✔ Backend деплойнат"
echo "   Инфраструктура (env vars, secrets, SA) се управлява от terraform/"

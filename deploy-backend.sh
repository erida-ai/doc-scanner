#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

IMAGE="europe-west1-docker.pkg.dev/erida-tools/virtual-archive/app:latest"
SERVICE="virtual-archive"
REGION="europe-west1"

echo "▶ Конфигурирам Docker auth..."
gcloud auth configure-docker europe-west1-docker.pkg.dev --quiet

echo "▶ Build Docker образ (linux/amd64)..."
docker buildx build --platform linux/amd64 -t "$IMAGE" --push "$ROOT"

echo "▶ Deploy към Cloud Run..."
gcloud run deploy "$SERVICE" \
  --image "$IMAGE" \
  --region "$REGION" \
  --quiet

echo "✔ Backend деплойнат → https://${SERVICE}-380461089834.${REGION}.run.app"

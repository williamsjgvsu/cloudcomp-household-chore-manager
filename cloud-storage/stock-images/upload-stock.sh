#!/usr/bin/env bash
# Uploads the chore stock images to gs://<bucket>/stock/
set -euo pipefail
PROJECT_ID="${PROJECT_ID:-cis437cloudproject}"
BUCKET="${PROJECT_ID}-chore-images"
DIR="$(cd "$(dirname "$0")" && pwd)"
gcloud storage cp "$DIR"/*.png "gs://$BUCKET/stock/" --content-type=image/png \
  --cache-control="public, max-age=86400"
gcloud storage ls "gs://$BUCKET/stock/"

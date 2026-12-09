#!/usr/bin/env bash
# Cloud Storage setup for Chore Management Pro
# Creates the private image bucket and gives the Cloud Run API access to it.
# Safe to re-run: anything that already exists is skipped.
# Usage:  bash cloud-storage/setup-storage.sh
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-cis437cloudproject}"
REGION="us-central1"
BUCKET="${PROJECT_ID}-chore-images"
SA_NAME="chore-api"
SA="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

gcloud config set project "$PROJECT_ID"
gcloud services enable storage.googleapis.com

# 1. Bucket (private, single region)
if ! gcloud storage buckets describe "gs://$BUCKET" >/dev/null 2>&1; then
  gcloud storage buckets create "gs://$BUCKET" \
    --location="$REGION" --uniform-bucket-level-access
else
  echo "Bucket gs://$BUCKET already exists"
fi

# 2. Block public access
gcloud storage buckets update "gs://$BUCKET" --public-access-prevention

# 3. Service account used by the Cloud Run API
if ! gcloud iam service-accounts describe "$SA" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SA_NAME" --display-name="Chore API"
  sleep 10
fi
gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" \
  --member="serviceAccount:$SA" --role="roles/storage.objectAdmin" >/dev/null

# 4. Lifecycle rule: delete images older than 1 year
gcloud storage buckets update "gs://$BUCKET" \
  --lifecycle-file="$SCRIPT_DIR/lifecycle.json"

echo "Cloud Storage ready: gs://$BUCKET (API access for $SA)"

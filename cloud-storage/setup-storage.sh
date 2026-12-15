#!/usr/bin/env bash
# Cloud Storage setup for Chore Management Pro
# Creates the private image bucket and gives the Cloud Run API access to it.
# Safe to re-run: anything that already exists is skipped.
# Usage:  bash cloud-storage/setup-storage.sh

# Exit on any error (-e), on use of an unset variable (-u),
# and if any command in a pipeline fails (-o pipefail).
set -euo pipefail

# --- Config ---
# PROJECT_ID can be overridden from the environment; defaults to the class project.
PROJECT_ID="${PROJECT_ID:-cis437cloudproject}"
REGION="us-central1"                          # Same region as Cloud Run to avoid cross-region latency/egress
BUCKET="${PROJECT_ID}-chore-images"           # Bucket names are global, so prefix with the project ID
SA_NAME="chore-api"                           # Service account the Cloud Run API runs as
SA="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"   # Absolute path of this script's folder (to find lifecycle.json)

# Point gcloud at the right project and make sure the Storage API is on.
gcloud config set project "$PROJECT_ID"
gcloud services enable storage.googleapis.com

# 1. Bucket (private, single region)
# Only create it if it doesn't exist yet (describe fails -> bucket missing).
# --uniform-bucket-level-access turns off per-object ACLs so access is
# controlled only by IAM at the bucket level.
if ! gcloud storage buckets describe "gs://$BUCKET" >/dev/null 2>&1; then
  gcloud storage buckets create "gs://$BUCKET" \
    --location="$REGION" --uniform-bucket-level-access
else
  echo "Bucket gs://$BUCKET already exists"
fi

# 2. Block public access
# Enforces public access prevention so nothing in the bucket can ever be
# made public (e.g. by an accidental allUsers grant). Safe to run repeatedly.
gcloud storage buckets update "gs://$BUCKET" --public-access-prevention

# 3. Service account used by the Cloud Run API
# Create the service account if it doesn't exist. The sleep gives IAM a few
# seconds to propagate the new account before we grant it a role.
if ! gcloud iam service-accounts describe "$SA" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SA_NAME" --display-name="Chore API"
  sleep 10
fi
# Grant the API full object access (create/read/delete) on THIS bucket only,
# not project-wide, to follow least privilege. Adding an existing binding is a no-op.
gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" \
  --member="serviceAccount:$SA" --role="roles/storage.objectAdmin" >/dev/null

# 4. Lifecycle rule: delete images older than 1 year
# Rule is defined in lifecycle.json next to this script; keeps storage costs down.
gcloud storage buckets update "gs://$BUCKET" \
  --lifecycle-file="$SCRIPT_DIR/lifecycle.json"

echo "Cloud Storage ready: gs://$BUCKET (API access for $SA)"

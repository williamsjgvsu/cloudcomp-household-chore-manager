#!/usr/bin/env bash
# Checks the bucket works by uploading, reading and deleting a test file
# as the chore-api service account (the same account the app uses).
# One-time: you need roles/iam.serviceAccountTokenCreator on chore-api (see README).

# Exit on any error, unset variable, or failed pipeline step.
set -euo pipefail

# --- Config (must match setup-storage.sh) ---
PROJECT_ID="${PROJECT_ID:-cis437cloudproject}"   # Override via env if needed
BUCKET="${PROJECT_ID}-chore-images"
SA="chore-api@${PROJECT_ID}.iam.gserviceaccount.com"
OBJ="gs://$BUCKET/test/sa-test.txt"              # Throwaway object under test/

# Create a small local file with known content to upload.
echo "hello from chore-api" > /tmp/sa-test.txt

# Each command runs AS the service account (--impersonate-service-account),
# so this proves the app's own permissions work, not just yours.
gcloud storage cp /tmp/sa-test.txt "$OBJ" --impersonate-service-account="$SA"              # Write
result="$(gcloud storage cat "$OBJ" --impersonate-service-account="$SA")"                  # Read back
gcloud storage rm "$OBJ" --impersonate-service-account="$SA"                               # Delete (clean up)

# Compare what we read back with what we uploaded.
if [[ "$result" == "hello from chore-api" ]]; then
  echo "PASS: chore-api can write, read and delete in gs://$BUCKET"
else
  echo "FAIL: unexpected content: $result"; exit 1
fi

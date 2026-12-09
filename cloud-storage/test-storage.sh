#!/usr/bin/env bash
# Checks the bucket works by uploading, reading and deleting a test file
# as the chore-api service account (the same account the app uses).
# One-time: you need roles/iam.serviceAccountTokenCreator on chore-api (see README).
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-cis437cloudproject}"
BUCKET="${PROJECT_ID}-chore-images"
SA="chore-api@${PROJECT_ID}.iam.gserviceaccount.com"
OBJ="gs://$BUCKET/test/sa-test.txt"

echo "hello from chore-api" > /tmp/sa-test.txt
gcloud storage cp /tmp/sa-test.txt "$OBJ" --impersonate-service-account="$SA"
result="$(gcloud storage cat "$OBJ" --impersonate-service-account="$SA")"
gcloud storage rm "$OBJ" --impersonate-service-account="$SA"

if [[ "$result" == "hello from chore-api" ]]; then
  echo "PASS: chore-api can write, read and delete in gs://$BUCKET"
else
  echo "FAIL: unexpected content: $result"; exit 1
fi

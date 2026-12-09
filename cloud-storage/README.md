# Cloud Storage

Stores the photos attached to chores.

| Setting | Value |
|---|---|
| Bucket | `cis437cloudproject-chore-images` |
| Location | `us-central1`, Standard storage class |
| Access | Private: uniform bucket-level access and public access prevention are on |
| Who can use it | Only `chore-api@cis437cloudproject.iam.gserviceaccount.com` (Storage Object Admin) |
| Lifecycle | Images older than 365 days are deleted automatically |

## How the app uses it
- Images are stored in one folder per household: `<householdId>/<random-id>.<ext>`
- `POST /upload` saves the image and returns its path, which is stored on the task in Firestore.
- `GET /images/<path>` returns the image only if the user belongs to that household.
- Deleting a task also deletes its image.
- The Cloud Run service needs the environment variable `BUCKET=cis437cloudproject-chore-images`.

## Setup
```bash
bash cloud-storage/setup-storage.sh
```

## Test
One-time: let yourself act as the API's service account.
```bash
gcloud iam service-accounts add-iam-policy-binding \
  chore-api@cis437cloudproject.iam.gserviceaccount.com \
  --member=user:$(gcloud config get-value account) \
  --role=roles/iam.serviceAccountTokenCreator
```
Then run this (wait about a minute after the step above):
```bash
bash cloud-storage/test-storage.sh
```

## Check what's stored
```bash
gcloud storage ls -r gs://cis437cloudproject-chore-images
```

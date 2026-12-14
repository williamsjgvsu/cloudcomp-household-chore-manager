import { Storage } from '@google-cloud/storage'

// Initialize the Google Cloud Storage client.
const storage = new Storage()

// Connect to the configured Cloud Storage bucket, using the default
// project bucket name if no BUCKET environment variable is provided.
export const bucket = storage.bucket(
  process.env.BUCKET || 'cis437cloudproject-chore-images'
)

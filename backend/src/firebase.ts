import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// Initialize Firebase Admin using the Google Cloud service account credentials.
const app = initializeApp({
  credential: applicationDefault(),
})

// Create and export the Firestore database connection for backend routes.
export const db = getFirestore(app)

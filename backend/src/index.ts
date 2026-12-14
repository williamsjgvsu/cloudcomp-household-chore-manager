import express from 'express'
import cors from 'cors'
import { db } from './firebase'
import householdRoutes from './households'
import choreRoutes from './chores'
import memberRoutes from './members'
import imageRoutes from './images'

const app = express()
const PORT = Number(process.env.PORT) || 3000

// Enable cross-origin requests and allow the API to receive JSON data.
app.use(cors())
app.use(express.json())

// Register API routes for household, chore, member, and image operations.
app.use('/households', householdRoutes)
app.use('/chores', choreRoutes)
app.use('/members', memberRoutes)
app.use('/images', imageRoutes)

// Root endpoint to confirm that the backend API is running.
app.get('/', (req, res) => {
  res.send('Chore Management Pro API is running!')
})

// Health check endpoint used to verify that the API is responding.
app.get('/health', (req, res) => {
  res.json({ status: 'OK' })
})

// Start the server on the configured port and allow external connections.
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`)
})

// Test the backend's connection to the Cloud Firestore database.
app.get('/test-firestore', async (req, res) => {
  try {
    await db.collection('backend-tests').limit(1).get()
    res.json({ status: 'Firestore connected!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Firestore connection failed' })
  }
})

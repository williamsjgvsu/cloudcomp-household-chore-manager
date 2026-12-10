import express from 'express'
import cors from 'cors'
import { db } from './firebase'
import householdRoutes from './households'
import choreRoutes from './chores'
import memberRoutes from './members'
import imageRoutes from './images'

const app = express()
const PORT = Number(process.env.PORT) || 3000
app.use(cors())
app.use(express.json())
app.use('/households', householdRoutes)
app.use('/chores', choreRoutes)
app.use('/members', memberRoutes)
app.use('/images', imageRoutes)
app.get('/', (req, res) => {
  res.send('Chore Management Pro API is running!')
})
app.get('/health', (req, res) => {
  res.json({ status: 'OK' })
})
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`)
})

app.get('/test-firestore', async (req, res) => {
  try {
    await db.collection('backend-tests').limit(1).get()
    res.json({ status: 'Firestore connected!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Firestore connection failed' })
  }
})


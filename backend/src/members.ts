import { Router } from 'express'
import { db } from './firebase'
import { verifyToken } from './middleware/auth'

const router = Router()

// Retrieve all members belonging to the signed-in user's household.
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId

    // Find the user's household ID in Firestore.
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    // Retrieve all member records from the household's members collection.
    const members = await db
      .collection('households')
      .doc(householdId)
      .collection('members')
      .get()

    // Return the member information along with each member's document ID.
    res.json(members.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not retrieve members' })
  }
})

export default router

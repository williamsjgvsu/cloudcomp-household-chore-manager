import { Router } from 'express'
import { db } from './firebase'
import { verifyToken } from './middleware/auth'

const router = Router()

// Get members of the user's household
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId

    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    const members = await db
      .collection('households')
      .doc(householdId)
      .collection('members')
      .get()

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

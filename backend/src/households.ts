import { Router } from 'express'
import { randomUUID } from 'crypto'
import { db } from './firebase'
import { verifyToken } from './middleware/auth'

const router = Router()

router.post('/create', verifyToken, async (req, res) => {
  try {
    const { name } = req.body

    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Household name is required' })
      return
    }

    const userId = res.locals.userId
    const { getAuth } = await import('firebase-admin/auth')
    const firebaseUser = await getAuth().getUser(userId)
    const displayName = firebaseUser.displayName || ''
    const email = firebaseUser.email || ''
    const user = await db.collection('users').doc(userId).get()

    if (user.exists && user.data()?.householdId) {
      res.status(400).json({ error: 'You already belong to a household' })
      return
    }

    const householdId = randomUUID()
    const householdRef = db.collection('households').doc(householdId)

    await db.runTransaction(async (transaction) => {
      transaction.set(householdRef, {
        name: name.trim(),
        createdBy: userId,
        createdAt: new Date(),
      })

      transaction.set(
        householdRef.collection('members').doc(userId),
        {
          name: displayName,
          email: email,
          role: 'admin',
        }
      )

      transaction.set(db.collection('users').doc(userId), {
        name: req.body.displayName || '',
        email: req.body.email || '',
        householdId,
      }, { merge: true })
    })

    res.status(201).json({
      message: 'Household created successfully',
      householdId,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not create household' })
  }
})


router.post('/join', verifyToken, async (req, res) => {
  try {
    const { householdId } = req.body

    if (!householdId || typeof householdId !== 'string') {
      res.status(400).json({ error: 'Household ID is required' })
      return
    }

    const userId = res.locals.userId

    const { getAuth } = await import('firebase-admin/auth')
    const firebaseUser = await getAuth().getUser(userId)

    const userRef = db.collection('users').doc(userId)
    const user = await userRef.get()

    if (user.exists && user.data()?.householdId) {
      res.status(400).json({ error: 'You already belong to a household' })
      return
    }

    const householdRef = db.collection('households').doc(householdId)
    const household = await householdRef.get()

    if (!household.exists) {
      res.status(404).json({ error: 'Household not found' })
      return
    }

    await db.runTransaction(async (transaction) => {
      transaction.set(
        householdRef.collection('members').doc(userId),
        {
          name: firebaseUser.displayName || '',
          email: firebaseUser.email || '',
          role: 'member',
        }
      )

      transaction.set(userRef, {
        name: firebaseUser.displayName || '',
        email: firebaseUser.email || '',
        householdId,
      }, { merge: true })
    })

    res.json({ message: 'Joined household successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not join household' })
  }
})

router.post('/leave', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const userRef = db.collection('users').doc(userId)
    const user = await userRef.get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(400).json({ error: 'You are not in a household' })
      return
    }

    const householdRef = db.collection('households').doc(householdId)
    const memberRef = householdRef.collection('members').doc(userId)

    await db.runTransaction(async (transaction) => {
      const household = await transaction.get(householdRef)
      const member = await transaction.get(memberRef)
      const members = await transaction.get(
        householdRef.collection('members')
      )

      if (!household.exists || !member.exists) {
        throw new Error('Household membership not found')
      }

      const remainingMembers = members.docs.filter(
        (doc) => doc.id !== userId
      )

      // Transfer admin status if the leaving member is the admin.
      if (member.data()?.role === 'admin' && remainingMembers.length > 0) {
        const newAdmin = remainingMembers[0]

        transaction.update(newAdmin.ref, { role: 'admin' })
        transaction.update(householdRef, {
          createdBy: newAdmin.id,
        })
      }

      transaction.delete(memberRef)
      transaction.update(userRef, { householdId: null })
    })

    res.json({ message: 'You left the household successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not leave household' })
  }
})

router.get('/current', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId

    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'You are not in a household' })
      return
    }

    const household = await db.collection('households').doc(householdId).get()

    if (!household.exists) {
      res.status(404).json({ error: 'Household not found' })
      return
    }

    res.json({
      householdId,
      name: household.data()?.name,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not retrieve household' })
  }
})
export default router
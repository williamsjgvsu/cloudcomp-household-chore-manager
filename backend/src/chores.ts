import { Router } from 'express'
import { randomUUID } from 'crypto'
import { db } from './firebase'
import { verifyToken } from './middleware/auth'

const router = Router()

// Get all chores in the user's household
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    const chores = await db
      .collection('households')
      .doc(householdId)
      .collection('chores')
      .get()

    res.json(chores.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not retrieve chores' })
  }
})

// Create a chore
router.post('/', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    const { title, assignedMemberIds, dueDate, imagePath } = req.body

    if (!title || typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: 'Chore title is required' })
      return
    }

    const members = await db
      .collection('households')
      .doc(householdId)
      .collection('members')
      .get()

    const memberIds = members.docs.map(doc => doc.id)

    if (
      !Array.isArray(assignedMemberIds) ||
      !assignedMemberIds.every((id: string) => memberIds.includes(id))
    ) {
      res.status(400).json({ error: 'Invalid assigned members' })
      return
    }

    const choreId = randomUUID()

    await db
      .collection('households')
      .doc(householdId)
      .collection('chores')
      .doc(choreId)
      .set({
        title: title.trim(),
        assignedMemberIds,
        dueDate: dueDate || null,
        completed: false,
        imagePath: imagePath || null,
        createdBy: userId,
        createdAt: new Date(),
      })

    res.status(201).json({
      message: 'Chore created successfully',
      choreId,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not create chore' })
  }
})

// Toggle chore completion
router.patch('/:choreId/complete', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    const choreRef = db
      .collection('households')
      .doc(householdId)
      .collection('chores')
      .doc(String(req.params.choreId))

    const chore = await choreRef.get()

    if (!chore.exists) {
      res.status(404).json({ error: 'Chore not found' })
      return
    }

    await choreRef.update({
      completed: !chore.data()?.completed,
    })

    res.json({ message: 'Chore updated successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not update chore' })
  }
})

// Delete a chore (household admins only)
router.delete('/:choreId', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    const memberRef = db
      .collection('households')
      .doc(householdId)
      .collection('members')
      .doc(userId)

    const member = await memberRef.get()

    if (member.data()?.role !== 'admin') {
      res.status(403).json({ error: 'Only admins can delete chores' })
      return
    }

    const choreRef = db
      .collection('households')
      .doc(householdId)
      .collection('chores')
      .doc(String(req.params.choreId))
    const chore = await choreRef.get()

    if (!chore.exists) {
      res.status(404).json({ error: 'Chore not found' })
      return
    }

    await choreRef.delete()

    res.json({ message: 'Chore deleted successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete chore' })
  }
})

export default router

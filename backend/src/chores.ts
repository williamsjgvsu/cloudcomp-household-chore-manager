import { Router } from 'express'
import { randomUUID } from 'crypto'
import { db } from './firebase'
import { verifyToken } from './middleware/auth'

const router = Router()

// Retrieve all chores belonging to the signed-in user's household.
router.get('/', verifyToken, async (req, res) => {
  try {
    // Get the user's household ID from their Firestore user record.
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    // Retrieve the chores stored under the user's household.
    const chores = await db
      .collection('households')
      .doc(householdId)
      .collection('chores')
      .get()

    // Return the chores along with their Firestore document IDs.
    res.json(chores.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not retrieve chores' })
  }
})

// Create a new chore in the user's current household.
router.post('/', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    // Get the chore details submitted by the frontend.
    const { title, assignedMemberIds, dueDate, imagePath } = req.body

    // Make sure the chore has a valid, non-empty title.
    if (!title || typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: 'Chore title is required' })
      return
    }

    // Retrieve household members to validate the assigned member IDs.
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

    // Generate a unique ID and save the new chore in Firestore.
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

// Toggle a chore between completed and incomplete.
router.patch('/:choreId/complete', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    // Find the requested chore within the user's household.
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

    // Reverse the current completion status in Firestore.
    await choreRef.update({
      completed: !chore.data()?.completed,
    })

    res.json({ message: 'Chore updated successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not update chore' })
  }
})

// Delete a chore, restricting this operation to household administrators.
router.delete('/:choreId', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    // Check the user's household membership and administrator role.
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

    // Find the chore and confirm that it exists before deleting it.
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

    // Permanently remove the chore from Firestore.
    await choreRef.delete()

    res.json({ message: 'Chore deleted successfully' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete chore' })
  }
})

export default router

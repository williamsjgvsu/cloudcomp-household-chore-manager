import { Router } from 'express'
import { randomUUID } from 'crypto'
import multer from 'multer'
import { db } from './firebase'
import { bucket } from './storage'
import { verifyToken } from './middleware/auth'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
})

const allowedTypes: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

// Upload an image
router.post('/upload', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId) {
      res.status(404).json({ error: 'No household found' })
      return
    }

    if (!req.file) {
      res.status(400).json({ error: 'No image provided' })
      return
    }

    const extension = allowedTypes[req.file.mimetype]

    if (!extension) {
      res.status(400).json({ error: 'Only PNG, JPEG, and WebP images are allowed' })
      return
    }

    const fileName = `${randomUUID()}.${extension}`
    const imagePath = `${householdId}/${fileName}`

    const file = bucket.file(imagePath)

    await file.save(req.file.buffer, {
      metadata: {
        contentType: req.file.mimetype,
        cacheControl: 'private, max-age=3600',
      },
    })

    res.status(201).json({
      message: 'Image uploaded successfully',
      imagePath,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not upload image' })
  }
})

// Download an image
router.get('/:householdId/:fileName', verifyToken, async (req, res) => {
  try {
    const userId = res.locals.userId
    const user = await db.collection('users').doc(userId).get()
    const householdId = user.data()?.householdId

    if (!householdId || householdId !== req.params.householdId) {
      res.status(403).json({ error: 'Access denied' })
      return
    }

    const fileName = String(req.params.fileName)

    if (!/^[\w-]+\.(png|jpg|webp)$/i.test(fileName)) {
      res.status(400).json({ error: 'Invalid image name' })
      return
    }

    const file = bucket.file(`${householdId}/${fileName}`)
    const [exists] = await file.exists()

    if (!exists) {
      res.status(404).json({ error: 'Image not found' })
      return
    }

    const [metadata] = await file.getMetadata()

    res.setHeader(
      'Content-Type',
      metadata.contentType || 'application/octet-stream'
    )
    res.setHeader('Cache-Control', 'private, no-store')

    file.createReadStream().pipe(res)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not retrieve image' })
  }
})

export default router

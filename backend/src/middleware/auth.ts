import { Request, Response, NextFunction } from 'express'
import { getAuth } from 'firebase-admin/auth'
export async function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.split('Bearer ')[1]
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }
  try {
    const decodedToken = await getAuth().verifyIdToken(token)
    res.locals.userId = decodedToken.uid
    next()
  } catch {
    res.status(401).json({ error: 'Invalid authentication token' })
  }
}
import { Request, Response, NextFunction } from 'express'
import { getAuth } from 'firebase-admin/auth'

// Middleware that verifies Firebase authentication before allowing API access.
export async function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Extract the Firebase ID token from the Authorization header.
  const token = req.headers.authorization?.split('Bearer ')[1]

  if (!token) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  try {
    // Verify the token and retrieve the authenticated user's information.
    const decodedToken = await getAuth().verifyIdToken(token)

    // Store the user's ID so protected API routes can identify them.
    res.locals.userId = decodedToken.uid

    // Continue to the requested API route after successful verification.
    next()
  } catch {
    // Reject requests containing invalid or expired authentication tokens.
    res.status(401).json({ error: 'Invalid authentication token' })
  }
}

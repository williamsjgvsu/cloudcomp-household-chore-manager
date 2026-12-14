import { auth } from '../firebase/config'

// Get the backend API URL from the environment configuration.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Send authenticated requests from the frontend to the backend API.
export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  // Get the currently signed-in Firebase user.
  const user = auth.currentUser

  if (!user) {
    throw new Error('You must be signed in')
  }

  // Retrieve the user's Firebase ID token for backend authentication.
  const token = await user.getIdToken()

  // Send the request with the authentication token in its headers.
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  })

  // Handle unsuccessful API responses and return the backend error message.
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'API request failed')
  }

  // Return JSON data when the backend responds with JSON.
  const contentType = response.headers.get('content-type')

  if (contentType?.includes('application/json')) {
    return response.json()
  }

  // Return the original response for non-JSON data, such as image files.
  return response
}

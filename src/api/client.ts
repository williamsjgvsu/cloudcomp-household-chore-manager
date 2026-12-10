import { auth } from '../firebase/config'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
console.log('Frontend API URL:', import.meta.env.VITE_API_URL)

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const user = auth.currentUser

  if (!user) {
    throw new Error('You must be signed in')
  }

  const token = await user.getIdToken()

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'API request failed')
  }

  const contentType = response.headers.get('content-type')

  if (contentType?.includes('application/json')) {
    return response.json()
  }

  return response
}

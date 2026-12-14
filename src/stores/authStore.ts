import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from '../firebase/config'

// Create the Pinia store for managing user authentication.
export const useAuthStore = defineStore('auth', () => {
  // Track the currently signed-in Firebase user and authentication loading state.
  const user = ref<User | null>(null)
  const loading = ref(true)

  // Listen for changes to the user's Firebase authentication status.
  function init() {
    onAuthStateChanged(auth, (firebaseUser) => {
      user.value = firebaseUser
      loading.value = false
    })
  }

  // Sign in using the Google account popup.
  async function login() {
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
  }

  // Sign out the current Firebase user.
  async function logout() {
    await signOut(auth)
  }

  // Make the authentication state and functions available to other components.
  return {
    user,
    loading,
    init,
    login,
    logout,
  }
})

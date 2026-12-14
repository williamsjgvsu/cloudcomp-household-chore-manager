import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

// Define the information stored for each household member.
export interface Member {
  id: string
  name: string
  role: string
  email?: string
}

// Pinia store for managing household member information.
export const useMemberStore = defineStore('members', () => {
  // Store the household members and track loading status.
  const members = ref<Member[]>([])
  const loading = ref(false)

  // Retrieve the members of the current household from the backend.
  async function loadMembers() {
    loading.value = true

    try {
      const data = await apiRequest('/members') as Member[]

      // Format member roles for display in the application.
      members.value = data.map(member => ({
        ...member,
        role: member.role === 'admin' ? 'Household Admin' : 'Member',
      }))
    } finally {
      loading.value = false
    }
  }

  // Make the store's state and functions available to components.
  return {
    members,
    loading,
    loadMembers,
  }
})

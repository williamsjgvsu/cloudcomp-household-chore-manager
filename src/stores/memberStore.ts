import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

export interface Member {
  id: string
  name: string
  role: string
  email?: string
}

export const useMemberStore = defineStore('members', () => {
  const members = ref<Member[]>([])
  const loading = ref(false)

  async function loadMembers() {
    loading.value = true

    try {
      const data = await apiRequest('/members') as Member[]

      members.value = data.map(member => ({
        ...member,
        role: member.role === 'admin' ? 'Household Admin' : 'Member',
      }))
    } finally {
      loading.value = false
    }
  }

  return {
    members,
    loading,
    loadMembers,
  }
})

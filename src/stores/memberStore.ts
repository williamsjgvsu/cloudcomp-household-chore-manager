import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface Member {
  id: number
  name: string
  role: string
}

export const useMemberStore = defineStore('members', () => {
  const members = ref<Member[]>([
    {
      id: 1,
      name: 'You',
      role: 'Household Admin',
    },
    {
      id: 2,
      name: 'Alex',
      role: 'Member',
    },
    {
      id: 3,
      name: 'Jordan',
      role: 'Member',
    },
  ])

  return {
    members,
  }
})

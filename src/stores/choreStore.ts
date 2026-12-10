import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

export interface Chore {
  id: string
  title: string
  assignedMemberIds: string[]
  dueDate: string
  completed: boolean
  imagePath?: string
}

export const useChoreStore = defineStore('chores', () => {
  const chores = ref<Chore[]>([])
  const loading = ref(false)

  const totalChores = computed(() => chores.value.length)

  const pendingChores = computed(() =>
    chores.value.filter((chore) => !chore.completed).length,
  )

  const completedChores = computed(() =>
    chores.value.filter((chore) => chore.completed).length,
  )

  async function loadChores() {
    loading.value = true

    try {
      chores.value = await apiRequest('/chores') as Chore[]
    } finally {
      loading.value = false
    }
  }

  async function addChore(
    title: string,
    assignedMemberIds: string[],
    dueDate: string,
    imagePath?: string,
  ) {
    await apiRequest('/chores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        assignedMemberIds,
        dueDate,
        imagePath,
      }),
    })

    await loadChores()
  }

  async function toggleCompleted(id: string) {
    await apiRequest(`/chores/${id}/complete`, {
      method: 'PATCH',
    })

    await loadChores()
  }

  async function deleteChore(id: string) {
    await apiRequest(`/chores/${id}`, {
      method: 'DELETE',
    })

    await loadChores()
  }

  return {
    chores,
    loading,
    totalChores,
    pendingChores,
    completedChores,
    loadChores,
    addChore,
    toggleCompleted,
    deleteChore,
  }
})

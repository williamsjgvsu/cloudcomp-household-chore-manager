import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

// Define the information stored for each household chore.
export interface Chore {
  id: string
  title: string
  assignedMemberIds: string[]
  dueDate: string
  completed: boolean
  imagePath?: string
}

// Pinia store for managing household chores and their status.
export const useChoreStore = defineStore('chores', () => {
  // Store the household chores and track loading status.
  const chores = ref<Chore[]>([])
  const loading = ref(false)

  // Calculate the total number of chores.
  const totalChores = computed(() => chores.value.length)

  // Count chores that have not yet been completed.
  const pendingChores = computed(() =>
    chores.value.filter((chore) => !chore.completed).length,
  )

  // Count chores that have been completed.
  const completedChores = computed(() =>
    chores.value.filter((chore) => chore.completed).length,
  )

  // Retrieve the current household's chores from the backend.
  async function loadChores() {
    loading.value = true

    try {
      chores.value = await apiRequest('/chores') as Chore[]
    } finally {
      loading.value = false
    }
  }

  // Create a new chore and refresh the chore list.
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

  // Toggle a chore's completion status and refresh the chore list.
  async function toggleCompleted(id: string) {
    await apiRequest(`/chores/${id}/complete`, {
      method: 'PATCH',
    })

    await loadChores()
  }

  // Delete a chore and refresh the chore list.
  async function deleteChore(id: string) {
    await apiRequest(`/chores/${id}`, {
      method: 'DELETE',
    })

    await loadChores()
  }

  // Make the chore data, computed values, and functions available to components.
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

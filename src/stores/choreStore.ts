import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export interface Chore {
  id: number
  title: string
  assignedMemberIds: number[]
  dueDate: string
  completed: boolean
}

export const useChoreStore = defineStore('chores', () => {
  const chores = ref<Chore[]>([
    {
      id: 1,
      title: 'Wash dishes',
      assignedMemberIds: [2],
      dueDate: '2026-12-09',
      completed: false,
    },
    {
      id: 2,
      title: 'Take out trash',
      assignedMemberIds: [1],
      dueDate: '2026-12-08',
      completed: true,
    },
    {
      id: 3,
      title: 'Clean kitchen',
      assignedMemberIds: [2, 3],
      dueDate: '2026-12-10',
      completed: false,
    },
  ])

  const totalChores = computed(() => chores.value.length)

  const pendingChores = computed(() =>
    chores.value.filter((chore) => !chore.completed).length,
  )

  const completedChores = computed(() =>
    chores.value.filter((chore) => chore.completed).length,
  )

  function addChore(title: string, assignedMemberIds: number[], dueDate: string) {
    chores.value.push({
      id: Date.now(),
      title,
      assignedMemberIds,
      dueDate,
      completed: false,
    })
  }

  function toggleCompleted(id: number) {
    const chore = chores.value.find((chore) => chore.id === id)

    if (chore) {
      chore.completed = !chore.completed
    }
  }

  function deleteChore(id: number) {
    chores.value = chores.value.filter((chore) => chore.id !== id)
  }

  return {
    chores,
    totalChores,
    pendingChores,
    completedChores,
    addChore,
    toggleCompleted,
    deleteChore
  }
})

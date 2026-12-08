<script setup lang="ts">
import { ref } from 'vue'
import { useChoreStore } from '../stores/choreStore'
import { useMemberStore } from '../stores/memberStore'

const choreStore = useChoreStore()
const memberStore = useMemberStore()

const newTitle = ref('')
const newAssignees = ref<number[]>([])
const newDueDate = ref('')

function addChore() {
  if (!newTitle.value || newAssignees.value.length === 0 || !newDueDate.value) {
    return
  }

  choreStore.addChore(newTitle.value, newAssignees.value, newDueDate.value)

  newTitle.value = ''
  newAssignees.value = []
  newDueDate.value = ''
}
</script>

<template>
  <div class="chores-page">
    <h1>Household Chores</h1>
    <p>Create and manage chores for your household.</p>

    <section class="create-chore">
      <h2>Create a Chore</h2>

      <form @submit.prevent="addChore">
        <label for="title">Chore Name</label>
        <input id="title" v-model="newTitle" type="text" placeholder="Enter chore name" />

        <label>Assign To</label>
        <div v-for="member in memberStore.members" :key="member.id">
          <label>
            <input
              v-model="newAssignees"
              type="checkbox"
              :value="member.id"
            />
            {{ member.name }}
          </label>
        </div>

        <label for="dueDate">Due Date</label>
        <input id="dueDate" v-model="newDueDate" type="date" />

        <button type="submit">Add Chore</button>
      </form>
    </section>

    <section class="chore-list">
      <h2>All Chores</h2>

      <div v-for="chore in choreStore.chores" :key="chore.id" class="chore-item">
        <div>
          <h3>{{ chore.title }}</h3>
          <p>
            Assigned to:
            {{
              memberStore.members
                .filter((member) => chore.assignedMemberIds.includes(member.id))
                .map((member) => member.name)
                .join(', ')
            }}
          </p>
          <p>Due: {{ chore.dueDate }}</p>
        </div>

        <div class="chore-actions">
            <span :class="chore.completed ? 'completed' : 'pending'">
                {{ chore.completed ? 'Completed' : 'Pending' }}
            </span>

            <button @click="choreStore.toggleCompleted(chore.id)">
                {{ chore.completed ? 'Undo' : 'Mark Complete' }}
            </button>

            <button class="delete-button" @click="choreStore.deleteChore(chore.id)">
                Delete
            </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
h1 {
  margin-bottom: 8px;
}

.chores-page > p {
  color: #666;
}

.create-chore,
.chore-list {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 20px;
  margin-top: 25px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
}

input:not([type='checkbox']) {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

button {
  padding: 10px 14px;
  background: #263746;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background: #3b5368;
}

.chore-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
  padding: 15px 0;
}

.chore-item h3 {
  margin: 0 0 5px;
}

.chore-item p {
  margin: 4px 0;
  color: #666;
}

.chore-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.pending {
  color: #a66b00;
}

.completed {
  color: #27834a;
}

.delete-button {
  background-color: #b83232;
}

.delete-button:hover {
  background-color: #922626;
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import { useChoreStore } from '../stores/choreStore'
import { useMemberStore } from '../stores/memberStore'

// Access household members and chores from the Pinia stores.
const choreStore = useChoreStore()
const memberStore = useMemberStore()

// Track the values entered when creating a new chore.
const newTitle = ref('')
const newAssignees = ref<string[]>([])
const newDueDate = ref('')
const selectedStockImage = ref('')

// Common chores with stock images stored in the frontend's public folder.
const stockChores = [
  { title: 'Buy groceries', image: '/stock-images/buy-groceries.png' },
  { title: 'Clean bathroom', image: '/stock-images/clean-bathroom.png' },
  { title: 'Mop floors', image: '/stock-images/mop-floors.png' },
  { title: 'Pay utilities', image: '/stock-images/pay-utilities.png' },
  { title: 'Take out trash', image: '/stock-images/take-out-trash.png' },
  { title: 'Vacuum', image: '/stock-images/vacuum.png' },
  { title: 'Wash dishes', image: '/stock-images/wash-dishes.png' },
  { title: 'Water plants', image: '/stock-images/water-plants.png' },
  { title: 'Wipe counters', image: '/stock-images/wipe-counters.png' },
]

// Fill in the chore name and image when a common chore is selected.
function selectStockChore(chore: { title: string; image: string }) {
  newTitle.value = chore.title
  selectedStockImage.value = chore.image
}

// Validate the form, create the chore, and reset the input fields.
function addChore() {
  if (!newTitle.value || newAssignees.value.length === 0 || !newDueDate.value) {
    return
  }

  // Send the new chore information to the chore store and backend API.
  choreStore.addChore(
    newTitle.value,
    newAssignees.value,
    newDueDate.value,
    selectedStockImage.value || undefined,
  )

  // Clear the form after submission.
  newTitle.value = ''
  newAssignees.value = []
  newDueDate.value = ''
  selectedStockImage.value = ''
}
</script>


<template>
  <!-- Main page for creating and managing household chores. -->
  <div class="chores-page">
    <h1>Household Chores</h1>
    <p>Create and manage chores for your household.</p>

    <!-- Allow users to select from a list of common chores. -->
    <section class="create-chore">
      <h2>Create a Chore</h2>
      
      <div class="stock-chores">
        <h3>Choose a Common Chore</h3>

        <div class="stock-grid">
          <div
            v-for="chore in stockChores"
            :key="chore.title"
            class="stock-card"
            :class="{ selected: selectedStockImage === chore.image }"
            @click="selectStockChore(chore)"
          >
            <img :src="chore.image" :alt="chore.title" />
            <p>{{ chore.title }}</p>
          </div>
        </div>
      </div>

      <!-- Form for entering chore details and assigning household members. -->
      <form @submit.prevent="addChore">
        <label for="title">Chore Name</label>
        <input id="title" v-model="newTitle" type="text" placeholder="Enter chore name" />

        <label>Assign To</label>
        <!-- Checkboxes allow a chore to be assigned to multiple members. -->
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

    <!-- Display existing chores and provide controls to manage them. -->
    <section class="chore-list">
      <h2>All Chores</h2>

      <div v-for="chore in choreStore.chores" :key="chore.id" class="chore-item">
        <!-- Display the selected stock image when available. -->
        <img
          v-if="chore.imagePath"
          :src="chore.imagePath"
          :alt="chore.title"
          class="chore-image"
        />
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

        <!-- Show chore status and provide completion and deletion actions. -->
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


<!-- Style Section -->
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

.stock-chores {
  margin-bottom: 25px;
}

.stock-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin-top: 15px;
}

.stock-card {
  border: 2px solid #ddd;
  border-radius: 6px;
  padding: 8px;
  cursor: pointer;
  text-align: center;
}

.stock-card:hover {
  border-color: #71869a;
}

.stock-card.selected {
  border-color: #263746;
  background-color: #eef2f5;
}

.stock-card img {
  width: 100%;
  height: 110px;
  object-fit: contain;
  border-radius: 4px;
}

.stock-card p {
  margin: 8px 0 2px;
  font-weight: bold;
}

.chore-image {
  width: 100%;
  max-width: 250px;
  height: 150px;
  object-fit: contain;
  border-radius: 6px;
  margin-bottom: 10px;
}
</style>

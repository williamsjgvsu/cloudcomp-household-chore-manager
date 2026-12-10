<script setup lang="ts">
import { ref } from 'vue'
import { apiRequest } from '../api/client'
import { useMemberStore } from '../stores/memberStore'
import { useChoreStore } from '../stores/choreStore'
import { onMounted } from 'vue'

const memberStore = useMemberStore()
const choreStore = useChoreStore()

const currentHouseholdId = ref('')
const currentHouseholdName = ref('')
const householdName = ref('')
const householdId = ref('')
const createdHouseholdId = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const loading = ref(false)


function copyHouseholdId() {
  navigator.clipboard.writeText(currentHouseholdId.value)
}

async function refreshHouseholdData() {
  try {
    await Promise.all([
      memberStore.loadMembers(),
      choreStore.loadChores(),
      loadCurrentHousehold(),
    ])
  } catch {
    errorMessage.value =
      'Your household was saved, but its members and chores could not be loaded. Please refresh the page.'
  }
}

async function loadCurrentHousehold() {
  try {
    const result = await apiRequest('/households/current') as {
      householdId: string
      name: string
    }

    currentHouseholdId.value = result.householdId
    currentHouseholdName.value = result.name
  } catch {
    currentHouseholdId.value = ''
    currentHouseholdName.value = ''
  }
}

async function createHousehold() {
  errorMessage.value = ''
  successMessage.value = ''
  createdHouseholdId.value = ''
  loading.value = true

  try {
    const result = await apiRequest('/households/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: householdName.value,
      }),
    }) as { householdId: string }

    createdHouseholdId.value = result.householdId
    successMessage.value = 'Household created successfully!'
    householdName.value = ''

    await refreshHouseholdData()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Could not create household'
  } finally {
    loading.value = false
  }
}

async function joinHousehold() {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  try {
    await apiRequest('/households/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        householdId: householdId.value.trim(),
      }),
    })

    successMessage.value = 'You joined the household successfully!'
    householdId.value = ''

    await refreshHouseholdData()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Could not join household'
  } finally {
    loading.value = false
  }
}

async function leaveHousehold() {
  if (!confirm('Are you sure you want to leave this household?')) {
    return
  }

  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  try {
    await apiRequest('/households/leave', {
      method: 'POST',
    })

    memberStore.members = []
    choreStore.chores = []
    createdHouseholdId.value = ''
    currentHouseholdId.value = ''
    currentHouseholdName.value = ''

    successMessage.value = 'You left the household successfully!'
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Could not leave household'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCurrentHousehold()
})
</script>

<template>
  <main class="household-page">
    <h1>Household</h1>
    <p>Create a new household or join one using an existing household ID.</p>

    <section>
      <h2>Create a Household</h2>

      <form @submit.prevent="createHousehold">
        <input
          v-model="householdName"
          type="text"
          placeholder="Household name"
          required
        />

        <button type="submit" :disabled="loading">
          Create Household
        </button>
      </form>
    </section>

    <section>
      <h2>Join a Household</h2>

      <form @submit.prevent="joinHousehold">
        <input
          v-model="householdId"
          type="text"
          placeholder="Enter household ID"
          required
        />

        <button type="submit" :disabled="loading">
          Join Household
        </button>
      </form>

    <section v-if="memberStore.members.length > 0">
      <h2>Current Household</h2>
      <p>You are currently a member of a household.</p>

      <button
        type="button"
        class="leave-button"
        :disabled="loading"
        @click="leaveHousehold"
      >
        Leave Household
      </button>
    </section>

    </section>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="successMessage" class="success">{{ successMessage }}</p>

    <div v-if="currentHouseholdId" class="household-id">
      <h3>{{ currentHouseholdName }}</h3>
      <p>Share this ID with the other members of your household:</p>
      <strong>{{ currentHouseholdId }}</strong>
      <button type="button" @click="copyHouseholdId">
        Copy Household ID
      </button>
    </div>
  </main>
</template>

<style scoped>
.household-page {
  max-width: 600px;
  margin: 0 auto;
}

section {
  margin-top: 25px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

input {
  padding: 10px;
}

button {
  padding: 10px;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
}

.error {
  color: red;
}

.success {
  color: green;
}

.household-id {
  margin-top: 20px;
  padding: 15px;
  background: #f0f0f0;
  overflow-wrap: anywhere;
}
.leave-button {
  background-color: #b83232;
  color: white;
  border: none;
  border-radius: 4px;
}

.leave-button:hover {
  background-color: #922626;
}
</style>

<script setup lang="ts">
import { ref } from 'vue'
import { apiRequest } from '../api/client'
import { useMemberStore } from '../stores/memberStore'
import { useChoreStore } from '../stores/choreStore'

const memberStore = useMemberStore()
const choreStore = useChoreStore()

const householdName = ref('')
const householdId = ref('')
const createdHouseholdId = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const loading = ref(false)

async function refreshHouseholdData() {
  try {
    await Promise.all([
      memberStore.loadMembers(),
      choreStore.loadChores(),
    ])
  } catch {
    errorMessage.value =
      'Your household was saved, but its members and chores could not be loaded. Please refresh the page.'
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
    </section>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="successMessage" class="success">{{ successMessage }}</p>

    <div v-if="createdHouseholdId" class="household-id">
      <p>Share this ID with the other members of your household:</p>
      <strong>{{ createdHouseholdId }}</strong>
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
</style>

<script setup lang="ts">
import { useMemberStore } from '../stores/memberStore'
import { useChoreStore } from '../stores/choreStore'
import { useAuthStore } from '../stores/authStore'

// Access authentication, household member, and chore data.
const choreStore = useChoreStore()
const memberStore = useMemberStore()
const authStore = useAuthStore()
</script>

<template>
  <!-- Main dashboard displaying household and chore information. -->
  <div class="dashboard">
    <h1>Dashboard</h1>
    <p>Manage your household chores in one place.</p>

    <!-- Prompt users to create or join a household if they have not joined one. -->
    <section
      v-if="authStore.user && !memberStore.loading && memberStore.members.length === 0"
      class="household-prompt"
    >
      <h2>You haven't joined a household yet!</h2>
      <p>Create a household or join one to start managing chores.</p>
      <RouterLink to="/household">Set Up Your Household</RouterLink>
    </section>

    <!-- Display summary counts calculated by the chore store. -->
    <section class="chore-summary">
      <div class="summary-card">
        <h3>Total Chores</h3>
        <p>{{ choreStore.totalChores }}</p>
      </div>

      <div class="summary-card">
        <h3>Pending</h3>
        <p>{{ choreStore.pendingChores }}</p>
      </div>

      <div class="summary-card">
        <h3>Completed</h3>
        <p>{{ choreStore.completedChores }}</p>
      </div>
    </section>

    <!-- Display the household's chores, assignments, due dates, and statuses. -->
    <section class="recent-chores">
      <h2>Household Chores</h2>

      <div
        v-for="chore in choreStore.chores"
        :key="chore.id"
        class="chore-item"
      >
        <!-- Display the chore image when one is available. -->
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

        <!-- Show whether the chore is completed or still pending. -->
        <span :class="chore.completed ? 'completed' : 'pending'">
          {{ chore.completed ? 'Completed' : 'Pending' }}
        </span>
      </div>

      <!-- Display a message when the household has no chores. -->
      <p v-if="choreStore.chores.length === 0">
        No chores have been created yet.
      </p>
    </section>
  </div>
</template>


<!-- Style section -->
<style scoped>
h1 {
  margin-bottom: 8px;
}

.dashboard > p {
  color: #666;
}

.chore-summary {
  display: flex;
  gap: 20px;
  margin: 30px 0;
}

.summary-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 20px;
  flex: 1;
}

.summary-card h3 {
  margin-top: 0;
  color: #666;
}

.summary-card p {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 0;
}

.recent-chores {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 20px;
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

.pending {
  color: #a66b00;
}

.completed {
  color: #27834a;
}

.chore-image {
  width: 100%;
  max-width: 200px;
  height: 120px;
  object-fit: contain;
  border-radius: 6px;
  margin-bottom: 10px;
}

.household-prompt {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 20px;
  margin-top: 20px;
}

.household-prompt a {
  display: inline-block;
  margin-top: 10px;
  color: #263746;
  font-weight: bold;
}
</style>

<script setup lang="ts">
import { useMemberStore } from '../stores/memberStore'
import { useChoreStore } from '../stores/choreStore'

const choreStore = useChoreStore()
const memberStore = useMemberStore()
</script>

<template>
  <div class="dashboard">
    <h1>Dashboard</h1>
    <p>Manage your household chores in one place.</p>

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

    <section class="recent-chores">
      <h2>Household Chores</h2>

      <div
        v-for="chore in choreStore.chores"
        :key="chore.id"
        class="chore-item"
      >
        <div>
          <h3>{{ chore.title }}</h3>
          <p>Assigned to:
            {{
                memberStore.members
                .filter((member) => chore.assignedMemberIds.includes(member.id))
                .map((member) => member.name)
                .join(', ')
            }}</p>
          <p>Due: {{ chore.dueDate }}</p>
        </div>

        <span :class="chore.completed ? 'completed' : 'pending'">
          {{ chore.completed ? 'Completed' : 'Pending' }}
        </span>
      </div>

      <p v-if="choreStore.chores.length === 0">
        No chores have been created yet.
      </p>
    </section>
  </div>
</template>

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
</style>

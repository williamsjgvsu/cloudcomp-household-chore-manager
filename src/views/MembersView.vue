<script setup lang="ts">
import { useMemberStore } from '../stores/memberStore'

// Access the household member data from the Pinia store.
const memberStore = useMemberStore()
</script>

<template>
  <!-- Display the members of the current household. -->
  <div class="members-page">
    <h1>Household Members</h1>
    <p>View the members of your household.</p>

    <!-- Loop through the household members and display their information. -->
    <section class="member-list">
      <div v-for="member in memberStore.members" :key="member.id" class="member-item">
        <div>
          <h3>{{ member.name }}</h3>
          <p>{{ member.role }}</p>
        </div>
      </div>
    </section>
  </div>
</template>


<!-- Style section -->
<style scoped>
.members-page > p {
  color: #666;
}

.member-list {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 20px;
  margin-top: 25px;
}

.member-item {
  border-bottom: 1px solid #eee;
  padding: 15px 0;
}

.member-item:last-child {
  border-bottom: none;
}

.member-item h3 {
  margin: 0 0 5px;
}

.member-item p {
  margin: 0;
  color: #666;
}
</style>

<script setup lang="ts">
import { watch } from 'vue'
import { useAuthStore } from './stores/authStore'
import { useMemberStore } from './stores/memberStore'
import { useChoreStore } from './stores/choreStore'

// Access the stores responsible for authentication, members, and chores.
const authStore = useAuthStore()
const memberStore = useMemberStore()
const choreStore = useChoreStore()

// Initialize the Firebase authentication state listener.
authStore.init()

// Watch for authentication changes to load or clear household data.
watch(
  () => authStore.user,
  async (user) => {
    if (user) {
      // Load household members and chores when a user signs in.
      await Promise.allSettled([
        memberStore.loadMembers(),
        choreStore.loadChores(),
      ])
    } else {
      // Clear household data when a user signs out.
      memberStore.members = []
      choreStore.chores = []
    }
  },
)
</script>


<template>
  <div id="app">
    <!-- Main navigation and authentication controls. -->
    <header>
      <nav>
        <h2>Chore Management Pro</h2>

        <div class="nav-links">
          <!-- Navigation links for the application's main pages. -->
          <RouterLink to="/">Dashboard</RouterLink>
          <RouterLink to="/chores">Chores</RouterLink>
          <RouterLink to="/members">Members</RouterLink>
          <RouterLink to="/household">Household</RouterLink>

          <!-- Display sign-in or sign-out controls after authentication loads. -->
          <div class="auth-section" v-if="!authStore.loading">
            <button v-if="!authStore.user" @click="authStore.login()">
              Sign in with Google
            </button>

            <div v-else>
              <span>{{ authStore.user.displayName }}</span>
              <button @click="authStore.logout()">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>

    <!-- Display the currently selected page through Vue Router. -->
    <main>
      <RouterView />
    </main>
  </div>
</template>

<!-- Style section -->
<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background-color: #f5f6f8;
  color: #333;
}

header {
  background-color: #263746;
  color: white;
  padding: 16px 32px;
}

nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

nav h2 {
  margin: 0;
}

.nav-links {
  display: flex;
  gap: 24px;
}

.nav-links a {
  color: white;
  text-decoration: none;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  text-decoration: underline;
}

main {
  max-width: 1200px;
  margin: 30px auto;
  padding: 0 24px;
}
</style>

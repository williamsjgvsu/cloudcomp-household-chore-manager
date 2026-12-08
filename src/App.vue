<script setup lang="ts">
</script>

<template>
  <div id="app">
    <header>
      <nav>
        <h2>Chore Management Pro</h2>

        <div class="nav-links">
          <RouterLink to="/">Dashboard</RouterLink>
          <RouterLink to="/chores">Chores</RouterLink>
          <RouterLink to="/members">Members</RouterLink>
        </div>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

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

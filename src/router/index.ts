import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import ChoresView from '../views/ChoresView.vue'
import MembersView from '../views/MembersView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
    },
    {
      path: '/chores',
      name: 'chores',
      component: ChoresView,
    },
    {
      path: '/members',
      name: 'members',
      component: MembersView,
    },
  ],
})

export default router

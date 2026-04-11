import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      // Ruta dinámica para vista de detalle
      path: '/conflicts/:id',
      name: 'conflict-detail',
      component: () => import('../views/ConflictDetailView.vue'),
    },
  ],
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
import Index from '../views/Index.vue'
import LoginVue from '@/views/Login.vue'
import PreferencesVue from '@/views/Preferences.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Index
    },
    {
      path: '/login',
      component: LoginVue
    },
    {
      path: '/preferences',
      component: PreferencesVue
    }
    // {
    //   path: '/about',
    //   name: 'about',
    //   // route level code-splitting
    //   // this generates a separate chunk (About.[hash].js) for this route
    //   // which is lazy-loaded when the route is visited.
    //   component: () => import('../views/AboutView.vue')
    // }
  ]
})

export default router

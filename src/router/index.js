import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

// --- STATIC VIEW IMPORTS ---
import DashboardView from '@/views/DashboardView.vue'
import LoginView from '@/views/auth/LoginView.vue'

// Hardware & Agencies
import PartsGalleryView from '@/views/parts/PartsGalleryView.vue'
import PartDetailView from '@/views/parts/PartDetailView.vue'
import AgencyListView from '@/views/agencies/AgencyListView.vue'
import AgencyDetailView from '@/views/agencies/AgencyDetailView.vue'

// DSN Map
import DsnMapView from '@/views/dsn/DsnMapView.vue'

// Missions & Legal
import ArtemisTwoView from '@/views/missions/ArtemisTwoView.vue'
import NewsView from '@/views/NewsView.vue'
import AcknowledgementsView from '@/views/AcknowledgementsView.vue'
import AssignmentView from '@/views/AssignmentView.vue'
import AboutView from '@/views/AboutView.vue'

// Protected Area
import ProfileView from '@/views/user/ProfileView.vue'
import CheckoutView from '@/views/checkout/CheckoutView.vue'
import SystemError404 from '@/views/SystemError404.vue'


const routes = [
  // --- CORE ---
  {
    path: '/',
    name: 'Dashboard',
    component: DashboardView,
  },

  // --- AUTHENTICATION ---
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
  },

  // --- HARDWARE CATALOG (KSP DATA) ---
  {
    path: '/parts',
    name: 'PartsGallery',
    component: PartsGalleryView,
    meta: { requiresAuth: true },
  },
  {
    path: '/parts/:partId',
    name: 'PartDetail',
    component: PartDetailView,
    props: true,
    meta: { requiresAuth: true },
  },
  {
    path: '/agencies',
    name: 'AgencyList',
    component: AgencyListView,
    meta: { requiresAuth: true },
  },
  {
    path: '/agencies/:agencyId',
    name: 'AgencyDetail',
    component: AgencyDetailView,
    props: route => ({ agencyId: Number(route.params.agencyId) }),
    meta: { requiresAuth: true },
  },

  // --- DEEP SPACE NETWORK (3D SPA) ---
  {
    path: '/dsn',
    name: 'DsnMap',
    component: DsnMapView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },

  // --- MISSIONS & ASSIGNMENT DETAILS ---
  {
    path: '/missions/artemis-ii',
    name: 'ArtemisII',
    component: ArtemisTwoView,
  },
  {
    path: '/news',
    name: 'News',
    component: NewsView,
  },
  {
    path: '/acknowledgments',
    name: 'Acknowledgments',
    component: AcknowledgementsView,
  },
  {
    path: '/about',
    name: 'About',
    component: AboutView,
  },
  {
    path: '/assignment-details',
    name: 'Assignment',
    component: AssignmentView,
  },

  // --- PROTECTED ROUTES ---
  {
    path: '/profile',
    name: 'UserProfile',
    component: ProfileView,
    meta: { requiresAuth: true },
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: CheckoutView,
    meta: { requiresAuth: true },
  },

  // --- 404 CATCH-ALL ---
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: SystemError404,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Ensures clean top-alignment when navigating between long pages
    return savedPosition || { top: 0, behavior: 'smooth' }
  },
})

// --- GLOBAL NAVIGATION GUARD ---
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  document.title = to.name ? `JPL Databank - ${String(to.name)}` : 'JPL Core Ops Databank'

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    // Authenticated but not admin — send to dashboard with a flag
    return next({ path: '/', query: { denied: '1' } })
  }

  next()
})

export default router

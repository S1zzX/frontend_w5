import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/authStore'
import { useVabStore } from './stores/vabStore'

// FontAwesome
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faHeart as fasHeart, faCommentDots, faTrash, faPen, faArrowRight } from '@fortawesome/free-solid-svg-icons'
import { faHeart as farHeart } from '@fortawesome/free-regular-svg-icons'
library.add(fasHeart, farHeart, faCommentDots, faTrash, faPen, faArrowRight)

// import nasa gui stuff
import 'nasawds/src/css/styles.css'
// Bootstrap grid (required by spec)
import 'bootstrap/dist/css/bootstrap-grid.min.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.component('fa-icon', FontAwesomeIcon)

// ── Custom directives ──────────────────────────────────────────────────────
// v-focus: automatically focuses the element when it mounts
app.directive('focus', {
  mounted(el) {
    el.focus();
  },
})

// v-highlight: adds a temporary highlight pulse to draw attention to an element.
// Usage: v-highlight or v-highlight="'#ffbe2e'" to customise colour.
app.directive('highlight', {
  mounted(el, binding) {
    const colour = binding.value || '#2491ff';
    const original = el.style.outline;
    el.style.transition = 'outline 0.2s ease';
    el.style.outline = `3px solid ${colour}`;
    el.style.outlineOffset = '2px';
    setTimeout(() => {
      el.style.outline = original || 'none';
    }, 1800);
  },
})

// If the user already has a token from a previous session, hydrate their cart
const authStore = useAuthStore()
if (authStore.isAuthenticated) {
    const vabStore = useVabStore()
    vabStore.fetchCart()
}

app.mount('#app')

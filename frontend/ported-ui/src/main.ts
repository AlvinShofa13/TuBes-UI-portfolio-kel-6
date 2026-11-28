import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import './index.css'
import App from './App.vue'
import Home from './pages/Home.vue'
import MemberProfile from './pages/MemberProfile.vue'
import Demo from './pages/Demo.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/anggota/:slug', component: MemberProfile },
    { path: '/demo', component: Demo },
  ],
})

createApp(App).use(router).mount('#root')
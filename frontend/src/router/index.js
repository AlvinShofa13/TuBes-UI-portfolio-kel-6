/**
 * Router.
 * - Publik  : /, /:slug anggota
 * - Admin   : /admin/* (meta.requiresAuth) -> redirect ke login jika belum login
 */
import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '@/composables/useAuth';

const routes = [
  { path: '/', name: 'home', component: () => import('@/views/PortedHomeView.vue') },
  { path: '/anggota/ismiati', name: 'member-ismiati', component: () => import('@/views/members/IsmiPageView.vue') },
  { path: '/anggota/nandito', name: 'dito-portfolio', component: () => import('@/views/members/DitoPageView.vue') },
  { path: '/anggota/ahmad-alvin', name: 'member-alvin', component: () => import('@/views/members/AlvinPageView.vue') },
  { path: '/anggota/alif', name: 'member-alif', component: () => import('@/views/members/AlifPageView.vue') },
  { path: '/anggota/azriel', name: 'member-azriel', component: () => import('@/views/members/AzrielPageView.vue') },
  {
    path: '/anggota/nandito/admin',
    name: 'dito-admin',
    component: () => import('@/features/dito/views/DitoAdminDashboardView.vue'),
    meta: { requiresAuth: true },
  },
  { path: '/anggota/nandito/projects/:id', name: 'dito-project-detail', component: () => import('@/features/dito/views/DitoProjectDetailView.vue') },
  { path: '/anggota/:slug', name: 'member-detail', component: () => import('@/views/PortedMemberProfileView.vue') },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/views/admin/LoginView.vue'),
    meta: { layout: 'admin' },
  },
  {
    path: '/admin',
    meta: { layout: 'admin', requiresAuth: true },
    children: [
      { path: '', redirect: { name: 'admin-projects' } },
      { path: 'projects', name: 'admin-projects', component: () => import('@/views/admin/ProjectListView.vue') },
      { path: 'projects/new', name: 'admin-project-create', component: () => import('@/views/admin/ProjectFormView.vue') },
      { path: 'projects/:id/edit', name: 'admin-project-edit', component: () => import('@/views/admin/ProjectFormView.vue'), props: true },
      { path: 'experiences', name: 'admin-experiences', component: () => import('@/views/admin/ExperienceListView.vue') },
      { path: 'experiences/new', name: 'admin-experience-create', component: () => import('@/views/admin/ExperienceFormView.vue') },
      { path: 'experiences/:id/edit', name: 'admin-experience-edit', component: () => import('@/views/admin/ExperienceFormView.vue'), props: true },
      { path: 'skills', name: 'admin-skills', component: () => import('@/views/admin/SkillListView.vue') },
      { path: 'skills/new', name: 'admin-skill-create', component: () => import('@/views/admin/SkillFormView.vue') },
      { path: 'skills/:id/edit', name: 'admin-skill-edit', component: () => import('@/views/admin/SkillFormView.vue'), props: true },
      { path: 'members', name: 'admin-members', component: () => import('@/views/admin/MemberListView.vue') },
    ],
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const { isLoggedIn } = useAuth();
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: 'admin-login', query: { redirect: to.fullPath } };
  }
  return true;
});

export default router;

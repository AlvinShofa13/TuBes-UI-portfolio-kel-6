# Frontend - Vue 3 + Vite

```
src/
├── api/
│   ├── client.js          # request JSON, uploadFile, resolveAssetUrl
│   ├── auth.js            # login, me
│   ├── members.js         # getMembers, getMemberBySlug, updateMember
│   ├── projects.js        # CRUD project
│   ├── experiences.js     # CRUD experience
│   └── skills.js          # CRUD skill
├── composables/
│   ├── useAuth.js         # state token (localStorage), login, logout
│   ├── useMember.js       # detail anggota by slug
│   └── useMemberContent.js # experiences + skills per owner
├── components/
│   ├── ProjectPhotoUploader.vue # upload/URL hingga 5 foto project
│   ├── ExperienceDetailModal.vue # modal detail pengalaman anggota
│   ├── MemberCardPorted.vue     # kartu anggota beranda
│   └── ui/                # komponen global (BaseButton, BaseToast, dll.)
├── plugins/ui.js          # registrasi komponen global
├── assets/theme.css       # tema per anggota via CSS custom properties
├── layouts/
│   ├── PublicLayout.vue
│   └── AdminLayout.vue    # sidebar fixed/sticky di desktop
├── router/index.js        # route publik, anggota, admin + guard login
├── views/
│   ├── PortedHomeView.vue
│   ├── PortedMemberProfileView.vue
│   ├── members/           # 1 file per anggota, desain khas masing-masing
│   └── admin/             # login, Project/Experience/Skill, Anggota
├── assets/main.css
├── App.vue
└── main.js
```

## Aturan halaman anggota
- Desain bebas di `views/members/AnggotaXView.vue`.
- **Data wajib** diambil lewat API backend (mis. `useMember('<slug>')` atau
  `useMemberContent(owner)`), jangan hardcode data.
- Link GitHub anggota berasal dari data backend; foto profil dan `/uploads/...`
  di-resolve dengan `resolveAssetUrl()`.
- Project kolaboratif membawa `owners` (array) dan `images` (maks. 5) dari API.

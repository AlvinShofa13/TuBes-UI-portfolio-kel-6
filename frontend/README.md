# Frontend - Vue 3 + Vite

```
src/
├── api/
│   ├── client.js          # wrapper fetch (base URL, JSON, token, error)
│   ├── auth.js            # login, me
│   ├── members.js         # getMembers, getMemberBySlug, updateMember
│   └── projects.js        # CRUD project
├── composables/
│   ├── useAuth.js         # state token (localStorage), login, logout
│   └── useMember.js       # ambil data anggota by slug -> dipakai halaman detail
├── components/
│   ├── MemberCard.vue     # kartu anggota (halaman utama)
│   └── ProjectCard.vue    # kartu project (bisa dipakai/di-override tiap anggota)
├── layouts/
│   ├── PublicLayout.vue
│   └── AdminLayout.vue
├── router/index.js        # route publik, anggota, admin + guard login
├── views/
│   ├── HomeView.vue
│   ├── NotFoundView.vue
│   ├── members/           # ★ 1 file per anggota, desain bebas
│   └── admin/             # login, list project, form project, list anggota
├── assets/main.css
├── App.vue
└── main.js
```

## Aturan halaman anggota
- Desain bebas di `views/members/AnggotaXView.vue`.
- **Data wajib** diambil lewat `useMember('<slug>')`, jangan fetch sendiri,
  supaya isi tiap halaman konsisten.
- Ganti slug `anggota-x` sesuai slug di database (lihat `backend/database/seed.js`).

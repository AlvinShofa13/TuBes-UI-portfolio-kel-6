# Portofolio Kelompok

Website portofolio kelompok (5 anggota). Halaman utama menampilkan anggota,
setiap anggota mendesain halaman detailnya sendiri, tetapi data project
diambil dari REST API yang sama.

## Tech Stack
| Bagian   | Teknologi                                  |
|----------|--------------------------------------------|
| Frontend | Vue 3 + Vite + Vue Router, `fetch` native  |
| Backend  | Node.js + Express, JWT, bcrypt             |
| Database | MySQL (`mysql2`)                           |

## Struktur
```
.
├── backend/    # REST API (lihat backend/README.md)
└── frontend/   # Vue app  (lihat frontend/README.md)
```

## Fitur
- **Publik**: list anggota, detail anggota + project, detail project.
- **Admin** (1 akun, bisa dipakai login bersamaan karena JWT stateless):
  CRUD project dan mengaitkan project dengan satu/lebih anggota.

## Menjalankan
```bash
# Backend
cd backend
cp .env.example .env      # isi kredensial MySQL & JWT_SECRET
npm install
mysql -u root -p < database/schema.sql
npm run seed
npm run dev               # http://localhost:3000

# Frontend
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Pembagian Tugas (isi bersama)
| Anggota | Halaman detail                             | Tugas tambahan |
|---------|--------------------------------------------|----------------|
| 1       | `frontend/src/views/members/AlifPageView.vue` | TODO        |
| 2       | `frontend/src/views/members/AlvinPageView.vue` | TODO        |
| 3       | `frontend/src/views/members/AzrielPageView.vue` | TODO        |
| 4       | `frontend/src/views/members/DitoPageView.vue` | TODO        |
| 5       | `frontend/src/views/members/IsmiPageView.vue` | TODO        |

## Konvensi
- Branch: `feat/<nama-fitur>`, `fix/<nama>`; merge lewat Pull Request.
- Jangan commit file `.env`.
- Format response API: `{ "data": ... }` untuk sukses, `{ "message": "..." }` untuk error.

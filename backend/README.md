# Backend - REST API

Alur: **Route -> Middleware -> Controller -> Service -> MySQL**

```
src/
├── config/db.js            # pool koneksi MySQL (mysql2/promise)
├── routes/                 # definisi endpoint (termasuk upload & dito)
├── controllers/            # baca req, panggil service, kirim res
├── services/               # logika bisnis + query SQL
├── middlewares/            # auth JWT, upload multer, error handler
├── modules/ismiati/        # endpoint khusus portofolio Ismi
├── data/                   # profil anggota (termasuk link GitHub)
├── utils/ApiError.js       # class error dengan status code
├── app.js                  # setup express + static /uploads
└── server.js               # entry point
database/
├── schema.sql              # struktur tabel
├── profile-seed.json       # seed experiences/skills anggota
└── seed.js                 # data awal: 1 admin + 5 anggota + project
uploads/                    # file upload admin (di-ignore git)
```

## Endpoint
| Method | Endpoint | Akses | Fungsi |
|--------|----------|-------|--------|
| POST | `/api/auth/login` | Publik | Login -> `{ data: { token } }` |
| GET | `/api/auth/me` | Admin | Cek token |
| GET | `/api/members` | Publik | List anggota (+ foto override dari DB) |
| GET | `/api/members/:slug` | Publik | Detail anggota + projects/experiences/skills |
| PUT | `/api/members/:id` | Admin | Update foto profil (`{ photo }`) |
| GET | `/api/projects` | Publik | List project, filter `?owner=` (termasuk kolaborator) |
| GET | `/api/projects/:id` | Publik | Detail project (`owner`, `owners`, `images`) |
| POST/PUT/DELETE | `/api/projects` | Admin | CRUD project: multi-owner, maks. 5 foto |
| GET | `/api/experiences`, `/api/skills` | Publik | List + filter `?owner=` / `?category=` |
| POST/PUT/DELETE | `/api/experiences`, `/api/skills` | Admin | CRUD experience / skill |
| POST | `/api/uploads` | Admin | Upload gambar multipart field `file` (maks. 5MB) |
| GET | `/uploads/:file` | Publik | File statis hasil upload |
| GET/POST/PUT/DELETE | `/api/dito/projects...` | Publik / Admin | Proyek Dito; mutasi wajib JWT |
| GET/PATCH/DELETE | `/api/dito/messages...` | Admin | Kotak masuk pesan Dito |
| POST | `/api/dito/messages` | Publik | Kirim pesan kontak |
| GET | `/api/ismiati/profile`, `/api/ismiati/projects...` | Publik | Data portofolio Ismi |

Endpoint admin wajib header `Authorization: Bearer <token>`. Upload memakai
`multipart/form-data` (JPG/PNG/WEBP/GIF, maks. 5MB) dan disimpan di
`backend/uploads/`, lalu diakses lewat `/uploads/<nama-file>`.

## Database
Tabel utama: `admins`, `projects` (termasuk kolom JSON `images`), `project_members`
(relasi kolaborasi multi-anggota), `member_profiles` (override foto anggota),
`experiences`, dan `skills`. Untuk database lama, lihat langkah migrasi di
README root.

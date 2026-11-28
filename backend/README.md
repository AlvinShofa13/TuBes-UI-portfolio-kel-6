# Backend - REST API

Alur: **Route -> Middleware -> Controller -> Service -> MySQL**

```
src/
├── config/db.js            # pool koneksi MySQL (mysql2/promise)
├── routes/                 # definisi endpoint
├── controllers/            # baca req, panggil service, kirim res
├── services/               # logika bisnis + query SQL
├── middlewares/            # auth JWT, validasi, error handler
├── utils/ApiError.js       # class error dengan status code
├── app.js                  # setup express
└── server.js               # entry point
database/
├── schema.sql              # struktur tabel
└── seed.js                 # data awal: 1 admin + 5 anggota
```

## Endpoint
| Method | Endpoint              | Akses  | Fungsi                                  |
|--------|-----------------------|--------|-----------------------------------------|
| POST   | /api/auth/login       | Publik | Login -> `{ data: { token } }`          |
| GET    | /api/auth/me          | Admin  | Cek token                               |
| GET    | /api/members          | Publik | List anggota                            |
| GET    | /api/members/:slug    | Publik | Detail anggota + project                |
| PUT    | /api/members/:id      | Admin  | Edit profil anggota                     |
| GET    | /api/projects         | Publik | List project (`?member=slug` opsional)  |
| GET    | /api/projects/:id     | Publik | Detail project + pemilik                |
| POST   | /api/projects         | Admin  | Tambah project (`memberIds: number[]`)  |
| PUT    | /api/projects/:id     | Admin  | Edit project / ubah pemilik             |
| DELETE | /api/projects/:id     | Admin  | Hapus project                           |

Endpoint admin wajib header `Authorization: Bearer <token>`.

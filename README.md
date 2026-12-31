# Portofolio Kelompok 6

Website portofolio kelompok (5 anggota). Halaman utama menampilkan daftar anggota
dari backend; setiap anggota tetap memakai desain halaman detailnya sendiri, tetapi
profil, proyek, pengalaman, dan keahlian seluruhnya diambil dari REST API dan
database yang sama.

## Tech Stack
| Bagian   | Teknologi                                      |
|----------|------------------------------------------------|
| Frontend | Vue 3 + Vite + Vue Router, `fetch` native     |
| Backend  | Node.js + Express, JWT, bcrypt, multer         |
| Database | MySQL (`mysql2`)                               |
| Test     | Vitest + `@vue/test-utils`                     |

## Struktur
```
.
├── backend/    # REST API (lihat backend/README.md)
└── frontend/   # Vue app  (lihat frontend/README.md)
```

## Arsitektur UI (Hybrid)
- **Komponen global** didaftarkan lewat `frontend/src/plugins/ui.js`:
  `BaseButton`, `BaseBadge`, `BaseModal`, `BaseToast`, `LoadingSkeleton`,
  `ErrorState`, `EmptyState`, dan `SectionHeader`.
- Tema tiap anggota memakai CSS custom property `--ui-*` di
  `frontend/src/assets/theme.css`, diaktifkan dengan atribut `data-theme`
  (`alif`, `alvin`, `azriel`, `ismiati`, `dito`).
- **Tidak semua komponen dipaksa global**: komponen global dipakai untuk tombol,
  badge, modal, toast, dan state (loading/error/empty), sedangkan layout dan
  komponen khas anggota tetap berada di folder fitur masing-masing.
- Komponen bersama `ProjectPhotoUploader.vue` dipakai form admin dan modal admin
  Dito untuk upload hingga 5 foto project (langsung upload file atau tambah URL).

## Data Backend
- Seluruh data yang tampil (daftar anggota, profil, proyek, pengalaman, keahlian)
  berasal dari API/DB. File statis `frontend/src/data/members.ts` sudah dihapus.
- Profil anggota disimpan di `backend/src/data/member-profiles.json` dan digabung
  dengan data database melalui endpoint `/api/members` dan `/api/members/:slug`.
- Foto profil dapat di-override dari database melalui tabel `member_profiles`
  (dikelola dari halaman admin **Anggota**). Override ini otomatis tampil di
  halaman publik semua anggota, termasuk `/api/ismiati/profile`.
- Alias slug/owner: `ismi` → `ismiati`, `dito`/`nandito` → `nandito`,
  `alvin` → `ahmad-alvin`.
- **Link GitHub di-hardcode** di data backend untuk semua anggota:
  - Ismi: `https://github.com/ismiatiandini`
  - Dito: `https://github.com/Nandito2545`
  - Alvin: `https://github.com/AlvinShofa13`
  - Alif: `https://github.com/Lipp12`
  - Azriel: `https://github.com/enduser666`
- **Kontak semua anggota** (`contacts` di `member-profiles.json`) memuat email,
  GitHub, dan LinkedIn. Email terisi untuk kelima anggota; URL profil LinkedIn
  tersedia untuk Dito dan Alvin, sedangkan anggota lain memakai tautan pencarian
  LinkedIn berdasarkan nama sebagai fallback sampai URL profil diisi.
- Sertifikasi Dito tetap statis di frontend dan **tidak** dimasukkan ke CRUD.
- Composable `useMember(slug)` memuat detail anggota, sedangkan
  `useMemberContent(owner)` memuat experiences dan skills lalu mengelompokkan
  skill per kategori.

## Fitur
### Publik
- `/` — daftar anggota dari `/api/members` (loading, error, empty state) dengan
  kartu berukuran seragam, lalu bagian **Project Kolaborasi** di bawahnya yang
  menampilkan project dengan lebih dari satu anggota (`/api/projects`, filter
  `owners.length > 1`, foto, dan badge kolaborator). Setiap kartu kolaborasi
  memiliki tombol **Lihat Detail** yang membuka modal berisi kategori, periode,
  role, ringkasan, latar belakang, tujuan, fitur utama, kontribusi, tech stack,
  daftar kolaborator, galeri foto, serta tautan repository/demo.
- `/anggota/ismiati`, `/anggota/nandito`, `/anggota/alif`, `/anggota/ahmad-alvin`,
  `/anggota/azriel` — halaman khas masing-masing anggota, menampilkan foto profil
  terbaru, tautan Email, GitHub, dan LinkedIn, pengalaman, keahlian, dan project.
- `/anggota/nandito/projects/:id` — detail proyek Dito dengan galeri multi-foto.
- `/anggota/:slug` — halaman profil generik dari backend.
- **Project kolaboratif**: satu project dapat dimiliki/dikerjakan beberapa
  anggota sekaligus (relasi `project_members`). Project tampil di halaman semua
  anggota kolaborator, dengan badge anggota pada kartu/detail.
- **Galeri project**: setiap project mendukung maksimal **5 foto**. Foto pertama
  menjadi cover, dan halaman detail anggota menampilkan galeri foto.
- Avatar dan gambar project yang berasal dari `/uploads/...` di-resolve otomatis
  ke origin backend lewat `resolveAssetUrl()`.
- Pencarian & filter:
  - Ismi: pencarian backend (`q`), filter kategori, sort, bookmark, reset filter.
  - Dito: pencarian & filter kategori client-side, sinkron dengan query backend
    `/api/dito/projects?search=&category=`.
  - Alvin: pencarian case-insensitive pada judul, kategori, role, ringkasan,
    latar belakang, tujuan, kontribusi, tech stack, dan fitur; filter kategori;
    reset filter. Halaman detail Alvin juga menampilkan daftar project
    (`/api/alvin/project`), pengalaman, dan kartu skill yang dikelompokkan per
    kategori dari data CRUD backend (`/api/members/ahmad-alvin`), lengkap dengan
    empty state bila data belum ditambahkan lewat admin. Kartu profil kiri Alvin
    tampil sebagai kartu hologram 3D yang muncul dari device proyektor bulat,
    dengan animasi muncul/float, efek tilt mengikuti pointer (desktop), dan
    posisi kartu sticky saat halaman di-scroll (desktop). Saat kartu diklik,
    kartu tersimpan ke device dan lingkaran proyektor berputar menghadap
    pengunjung untuk menampilkan inisial; klik lagi membuat device menghadap
    atas kembali dan kartu muncul. Tombol **Lebarkan** mengubah kartu profil
    menjadi banner headline selebar konten di atas daftar project; device
    bergerak halus (FLIP) dari bawah kartu ke sudut kiri atas sambil mengecil,
    lalu beam proyeksi melebar dan konten bergeser mulus. Tombol
    **Kembalikan** (atau tombol yang sama) mengembalikan kartu ke kolom kiri
    dengan animasi balik yang setara. Pada viewport mobile (≤640px), tombol
    perlebar disembunyikan dan kartu otomatis kembali ke tampilan normal bila
    layar dipersempit. Animasi menghormati `prefers-reduced-motion`.
  - Detail pengalaman: kartu/tombol pengalaman pada halaman Alvin, Alif, Azriel,
    dan Dito membuka modal detail (`ExperienceDetailModal`) berisi role,
    organisasi, lokasi, periode, tipe, status berlangsung, deskripsi, tanggung
    jawab, tags, dan dokumentasi foto; Ismi memakai kartu pengalaman yang dapat
    diperluas dengan data yang sama.
  - Admin Experience/Skill/Project: filter owner via query `?owner=`.
  - Filter owner pada project juga mencocokkan project kolaboratif (semua
    anggota di `project_members`).

### Admin
- Login JWT di `/admin/login` (1 akun admin dari seed). Form login dibuat
  terpusat dengan lebar maksimal 400px (tidak memenuhi layar) dan field password
  memiliki tombol ikon mata untuk menampilkan/menyembunyikan password.
- Sidebar admin di desktop **fixed/sticky setinggi viewport**, tidak ikut scroll
  konten dan tingginya konsisten berapa pun panjang halaman; di layar ≤900px
  sidebar berubah menjadi navigasi horizontal di atas konten.
- CRUD **Project**, **Experience**, dan **Skill** di `/admin/projects`,
  `/admin/experiences`, `/admin/skills` (list, tambah, edit, hapus).
- Form admin (Project/Experience/Skill dan modal form project dashboard Dito
  `ui-modal__card--full`) memenuhi lebar area konten/viewport pada desktop tanpa
  max-width sempit; halaman login admin dikecualikan dan tetap terpusat dengan
  lebar maksimal 400px. Grid form tetap satu kolom di layar kecil.
- Dropdown baku di form admin:
  - Experience **Tipe**: kosong (opsional), `Magang`, `Organisasi`,
    `Full Time`, `Part Time`, `Contract`, `Freelance`; nilai lama seperti
    `Pekerjaan`/`Profesional`/`Proyek` dipetakan otomatis saat edit.
  - Skill **Level**: kosong (opsional), `Beginner`, `Intermediate`, `Advanced`,
    `Expert`; nilai lama seperti `Mahir`/`Strong`/`Experienced` dipetakan ke
    opsi terdekat saat edit.
- Form Project admin mendukung:
  - pemilik utama + beberapa anggota kolaborator (minimal 1 anggota),
  - hingga 5 foto dengan tombol **Upload Foto** (langsung ke server) maupun input
    URL/GDrive opsional (tidak wajib), preview, ganti, dan hapus foto.
- Halaman **Anggota** di `/admin/members` menampilkan kelima anggota beserta foto
  saat ini dan tombol upload foto profil untuk setiap anggota.
- Dashboard admin Dito di `/anggota/nandito/admin` (butuh login): CRUD proyek
  Dito (termasuk kolaborator dan hingga 5 foto dengan upload), kotak masuk pesan
  (cari berdasarkan nama/email/subjek/isi pesan, filter status, tandai dibaca,
  hapus).
- Route admin & mutasi dilindungi `meta.requiresAuth` di frontend dan middleware
  JWT `auth` di backend, termasuk `POST /api/uploads`, `PUT /api/members/:id`,
  serta route admin/mutasi Dito (project dan messages).

## Endpoint Backend
Semua di bawah prefix `/api`, format sukses `{ "data": ... }`, error
`{ "message": "..." }`.

| Method & Path | Akses | Keterangan |
|---|---|---|
| `GET /health` | publik | Cek status |
| `POST /auth/login`, `GET /auth/me` | publik / JWT | Autentikasi admin |
| `GET /members`, `GET /members/:slug` | publik | Profil + projects/experiences/skills (termasuk `owners`, `images`, foto override) |
| `PUT /members/:id` | JWT | Update foto profil anggota (`{ "photo": "/uploads/..." }`; string kosong menghapus override) |
| `GET /projects`, `GET /projects/:id` | publik | Filter `?owner=` (mencakup kolaborator); response berisi `owner`, `owners`, `images`, `imageUrl` |
| `POST /projects`, `PUT /projects/:id`, `DELETE /projects/:id` | JWT | CRUD project: `owners` array, `images` maks. 5 |
| `GET /experiences`, `GET /experiences/:id` | publik | Filter `?owner=` |
| `POST/PUT/DELETE /experiences` | JWT | CRUD experience |
| `GET /skills`, `GET /skills/:id` | publik | Filter `?owner=`, `?category=` |
| `POST/PUT/DELETE /skills` | JWT | CRUD skill |
| `POST /uploads` | JWT | Upload 1 gambar (multipart field `file`, JPG/PNG/WEBP/GIF, maks. 5MB), response `{ data: { url, filename, ... } }` |
| `GET /uploads/:filename` | publik | File statis hasil upload (bukan di bawah `/api`) |
| `GET /:nama/project`, `GET /:nama/project/:slug` | publik | Proyek per anggota (termasuk kolaborasi) |
| `GET /dito/projects`, `GET /dito/projects/:id` | publik | Proyek Dito (termasuk kolaborasi) + `?search=&category=` |
| `POST/PUT/DELETE /dito/projects` | JWT | Mutasi proyek Dito; `owners` dapat berisi kolaborator |
| `POST /dito/messages` | publik | Kirim pesan kontak (validasi) |
| `GET /dito/messages`, `PATCH /dito/messages/:id/read`, `DELETE /dito/messages/:id` | JWT | Kotak masuk Dito |
| `GET /ismiati/profile`, `GET /ismiati/projects`, `GET /ismiati/projects/:slug`, `POST /ismiati/contact` | publik | Data Ismi + galeri/kolaborator + simulasi delay/error |

## Database & Seed
- Schema: `backend/database/schema.sql` (tabel `admins`, `projects`,
  `project_members`, `member_profiles`, `experiences`, `skills`).
- `projects.images` menyimpan JSON array URL foto (maks. 5); `projects.image_url`
  tetap diisi foto pertama untuk kompatibilitas.
- `project_members(project_id, owner)` menyimpan relasi kolaborasi project ke
  lebih dari satu anggota; `projects.owner` tetap menjadi pemilik utama/creator.
- `member_profiles(owner, photo)` menyimpan override foto profil anggota.
- Seed (`npm run seed`) membuat akun admin dari `.env` dan mengisi data awal:
  proyek Ismi/Dito/Alif/Azriel (`backend/database/azriel-projects.json`) beserta
  `project_members` dan `images`, experiences & skills Ismi/Azriel, serta skills
  Dito/Alvin dari `backend/database/profile-seed.json`.
- Field Ismi (`responsibilities`, `tags`, `evidenceImages`) disimpan sebagai teks
  JSON dan tetap dikembalikan sebagai array oleh service.
- Experience Alif sengaja kosong (data lama hanya placeholder) sehingga halaman
  menampilkan empty state sampai data ditambahkan lewat admin.
- **Migrasi database lama**: jalankan ulang `database/schema.sql`/buat tabel baru,
  lalu tambahkan kolom `images` bila database sudah ada:
  ```sql
  ALTER TABLE projects ADD COLUMN images TEXT NULL AFTER image_url;
  CREATE TABLE IF NOT EXISTS project_members (
    project_id INT NOT NULL,
    owner ENUM('azriel','alif','ismi','dito','alvin') NOT NULL,
    PRIMARY KEY (project_id, owner),
    CONSTRAINT fk_project_members_project
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS member_profiles (
    owner ENUM('azriel','alif','ismi','dito','alvin') PRIMARY KEY,
    photo VARCHAR(500) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  );
  ```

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
File upload disimpan di `backend/uploads/` (sudah di-ignore git) dan dilayani
oleh backend pada `/uploads/<nama-file>`. Pastikan frontend diarahkan ke backend
(`VITE_API_URL`, default `http://localhost:3000/api`).

## Testing & Verifikasi
```bash
cd frontend
npm test        # Vitest: 13 file, 129 test lulus
npm run build   # Vite production build
```
Cakupan unit test:
- Komponen UI global & plugin (`BaseButton`, `BaseBadge`, `BaseModal`,
  `BaseToast`, `LoadingSkeleton`, `ErrorState`, `EmptyState`, `SectionHeader`).
- Halaman anggota Alif, Alvin, Azriel, Dito (`useDitoProjects` + komponen admin),
  Ismi (filter, bookmark, contact, API) dan halaman portofolio generik
  (`PortedHomeView`, `PortedMemberProfileView`, `MemberCardPorted`), termasuk
  daftar project kolaborasi di landing page beserta modal detailnya, project
  kolaboratif, galeri multi-foto, tautan Email/GitHub/LinkedIn, serta pengalaman,
  kartu skill, dan kartu hologram interaktif Alvin (termasuk mode banner lebar
  dan animasi device) yang mengikuti data CRUD backend.
- Composable `useMember`, `useMemberContent`.
- API client & wrapper (`members`, `projects`, `experiences`, `skills`, `auth`,
  `ditoProjectsApi`, `ismiatiApi`), `uploadFile`, dan `resolveAssetUrl`.
- View admin Project/Experience/Skill (list, filter owner, hapus, form create/edit,
  validasi, payload) termasuk multi-owner, batas 5 foto, upload foto project,
  upload foto 5 anggota di halaman admin Anggota, dropdown Tipe Experience dan
  Level Skill (termasuk pemetaan nilai lama saat edit), serta login admin
  (toggle tampilkan/sembunyikan password dan submit kredensial).
- Modal admin Dito: validasi, kolaborator, multi-foto, dan kotak masuk.
- Pencarian/filter: Dito (showcase & kotak masuk), Ismi (backend + kategori),
  Alvin (multi-field + kategori + reset), admin owner filter (termasuk project
  kolaboratif).

## Responsif
Layout diuji/disesuaikan untuk mobile (~320px), tablet, dan desktop:
- Grid kartu memakai `minmax(min(...,100%),1fr)` agar tidak overflow.
- Header/nav/filter/tombol wrap pada layar sempit.
- Tabel admin dibungkus `.table-wrap` dengan scroll horizontal.
- Form dan daftar admin memakai lebar penuh area konten pada desktop; grid form
  dua kolom menjadi satu kolom di ≤640px. Login admin tetap terpusat dengan lebar
  maksimal 400px, dan halaman/modal admin Dito tidak dibatasi `max-w-6xl`/
  `max-width` sempit agar memenuhi layar pengunjung.
- Sidebar admin desktop sticky setinggi `100vh`; pada layar ≤900px menumpuk jadi
  navigasi horizontal yang dapat di-scroll.
- Grid uploader foto project dan halaman admin Anggota menyesuaikan jumlah kolom;
  input upload/URL wrap di layar sempit.
- Loading/error/empty state pada grid halaman utama membentang penuh
  (`col-span-full`).

## Pembagian Tugas (isi bersama)
| Anggota | Halaman detail | Tugas tambahan |
|---------|----------------|----------------|
| 1 | `frontend/src/views/members/AlifPageView.vue` | TODO |
| 2 | `frontend/src/views/members/AlvinPageView.vue` | DONE |
| 3 | `frontend/src/views/members/AzrielPageView.vue` | TODO |
| 4 | `frontend/src/views/members/DitoPageView.vue` | DONE |
| 5 | `frontend/src/views/members/IsmiPageView.vue` | DONE |

## Konvensi
- Branch: `feat/<nama-fitur>`, `fix/<nama>`; merge lewat Pull Request.
- Jangan commit file `.env`.
- Format response API: `{ "data": ... }` untuk sukses, `{ "message": "..." }` untuk error.

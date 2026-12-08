<div align="center">

# Sistem Pengaduan Layanan Sekolah

**Portal Pengaduan, Pemantauan Status, & Manajemen Layanan Sekolah Multi-Role**

[![PHP](https://img.shields.io/badge/PHP-8.1%2B%20Native-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-PDO%20Native-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JavaScript](https://img.shields.io/badge/Frontend-ES6%20Web%20Components-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/API/Web_components)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20External%20Libraries-10B981?style=flat-square)](#arsitektur--keunggulan-teknis)

<p>
  <strong>SMK PGRI 2 Ponorogo</strong> &nbsp;|&nbsp; Rekayasa Perangkat Lunak &nbsp;|&nbsp; Asesmen Sumatif Akhir Semester Ganjil
</p>

</div>

---

## Gambaran Umum

**Sistem Pengaduan Layanan Sekolah** adalah aplikasi web ringan dan terstruktur yang dirancang untuk menampung laporan kendala layanan sekolah (sarana & prasarana, kebersihan, jaringan laboratorium, administrasi, dan keamanan), menindaklanjuti status secara transparan, serta memantau perkembangan penanganan berbasis peran (*multi-role*).

Dibangun dengan **100% PHP 8.x Native OOP** di sisi backend dan **Vanilla ES6 Web Components SPA** di sisi frontend — **tanpa library eksternal, bundler, maupun framework berat** — aplikasi ini menerapkan *Clean Architecture*, isolasi data antar-pelapor, keamanan berlapis, serta antarmuka responsif bergaya modern lengkap dengan *Motion Engine* 60 FPS.

---

## Fitur Utama

* **Halaman Welcome & Autentikasi Multi-User**
  * Landing page informatif dengan alur 3 langkah layanan, pratinjau status penanganan, dan dukungan **Tema Terang & Gelap (`.dark`)**.
  * Halaman login dengan deteksi tombol `Caps Lock` secara *real-time*, umpan balik *RateLimiter*, dan tombol isi cepat akun uji praktik.
* **Pengiriman & Pemantauan Pengaduan (Pelapor)**
  * Pelapor memilih kategori, mengisi judul & uraian pengaduan; sistem otomatis membuat `nomor_pengaduan` (`PGD-YYYYMMDD-0001`) dan `tanggal` server di dalam transaksi database.
  * Isolasi data ketat: Pelapor hanya dapat melihat dan memantau daftar pengaduan **miliknya sendiri** beserta catatan tindak lanjut petugas.
* **Penanganan & Pembaruan Status (Petugas)**
  * Menampilkan seluruh laporan masuk lengkap dengan filter pencarian, status (`Baru`, `Diproses`, `Selesai`), kategori, dan tanggal.
  * Petugas dapat memperbarui status penanganan serta menambahkan `catatan_petugas` secara langsung.
* **Manajemen Akun & Kategori Tertutup (Admin)**
  * CRUD penuh **Akun Pengguna** (`admin`, `petugas`, `pelapor`) dengan proteksi anti-hapus akun sendiri dan integritas riwayat pengaduan.
  * CRUD penuh **Kategori Pengaduan** lengkap dengan penghitung jumlah laporan terpakai, serta pemantauan seluruh pengaduan secara *read-only*.

---

## Pembagian Hak Akses (RBAC)

| Peran (Role) | Wewenang & Ruang Lingkup |
| :--- | :--- |
| **Pelapor** (`pelapor`) | Membuat pengaduan baru (nomor & tanggal otomatis), melihat daftar dan detail pengaduan **miliknya sendiri**, serta memantau status & catatan petugas. Diblokir (`403`) dari data pelapor lain maupun menu Petugas/Admin. |
| **Petugas Layanan** (`petugas`) | Melihat seluruh daftar pengaduan masuk, menyaring laporan, dan mengubah status pengaduan (`Baru` → `Diproses` → `Selesai`) beserta catatan tindak lanjut. Diblokir (`403`) dari manajemen akun Admin. |
| **Administrator** (`admin`) | Mengelola akun pengguna (tambah, ubah, hapus), mengelola kategori layanan, serta memantau ringkasan dan daftar seluruh pengaduan sekolah. |

---

## Arsitektur & Keunggulan Teknis

### Backend (Clean Architecture — PHP OOP Murni)
```text
HTTP Request ──▶ Security::boot() ──▶ Router (Throttle + Auth + Role Middleware)
                                           │
                                    Auto-Wiring DI Container
                                           │
                                      Controller ──▶ Handler (Logika Bisnis Pengaduan)
                                           │
                                      Interface ◀── Repository ──▶ Model (Relasi ORM) ──▶ PDO MySQL
```

* **Auto-Wiring Dependency Injection:** Service Container rekursif berbasis `ReflectionClass` (`core/Container.php`) dengan pemetaan kontrak terpusat di `app/Providers/AppServiceProvider.php`.
* **Native Model, Enum & Filter Modular:** Enum PHP 8.1+ (`UserRole`, `StatusPengaduan`), relasi eksplisit `belongsTo`/`hasMany` (`core/Model.php`), serta filter query & *whitelist* pengurutan terpisah di `app/Filters/`.
* **Otomatisasi Core & Transaksi Atomik:** Konversi tipe numerik otomatis di `PDO` (`ATTR_STRINGIFY_FETCHES => false`) dan `Request::normalizeValue()`, serta penguncian nomor urut harian (`FOR UPDATE`) di dalam `DB::beginTransaction()` / `commit()` / `rollBack()`.

### Frontend (Web Components SPA Tanpa Dependency)
* **Arsitektur Berlapis (`BaseComponent` + Light DOM):** Pemisahan ketat antara `core/`, `services/`, `stores/` (Pub-Sub), `components/` (Dumb Components), `layouts/`, dan `pages/` (Smart Orchestrators) dengan 4 kondisi tampilan wajib (*Loading, Error, Empty, Success*).
* **Native Motion Engine (`MotionEngine.js` & `motion.css`):** Animasi GPU 60 FPS otomatis di setiap render (`IntersectionObserver` reveal `data-animate`, pelacakan kursor `data-spotlight`, animasi angka `data-counter`, navbar reaktif scroll, serta dukungan penuh `prefers-reduced-motion`).
* **Global Auto-Responsive (4 Breakpoint):** Seluruh aturan responsif Ponsel, Tablet, Desktop, dan Desktop Lebar dipusatkan di `resources/css/main.css` dengan Sidebar Desktop yang otomatis menjadi *Slide-Out Drawer* di layar kecil dan `.table-responsive` untuk tabel.

---

## Keamanan Bawaan (Security by Default)

* **Anti Brute-Force & Flooding:** `RateLimiter` khusus Login (terkunci 300 detik setelah 5x percobaan gagal) + `ThrottleMiddleware` global pada seluruh endpoint `/api/*` (`429 Too Many Requests`).
* **Anti SQL Injection & Mass-Assignment:** 100% *Prepared Statements* PDO (`ATTR_EMULATE_PREPARES => false`) dan penyaringan atribut `$fillable` / `$hidden` (kolom `password` disembunyikan otomatis).
* **Hardening Password & Sesi:** Hashing `PASSWORD_BCRYPT`, cookie `HttpOnly` & `SameSite=Lax`, mode sesi ketat, regenerasi Session ID saat login (`Security::regenerateSession()`), *User-Agent fingerprint* SHA-256, dan HTTP Security Headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
* **Isolasi Data & Proteksi XSS:** Sanitasi *null-byte*/script di `Security::sanitizeString()`, *escaping* HTML via `escapeHtml()` pada seluruh data dinamis frontend, serta validasi kepemilikan `user_id` di level Controller & Repository.

---

## Struktur Direktori

```text
pengaduan_sekolah/
├── app/
│   ├── Enums/                  # Enum PHP 8.1+ (UserRole, StatusPengaduan)
│   ├── Filters/                # Filter pencarian, status, kategori, & tanggal
│   ├── Handlers/               # Logika bisnis penomoran otomatis & update status
│   ├── Http/
│   │   ├── Controllers/        # Auth, Complaint, Category, User, & Welcome Controller
│   │   ├── Middleware/         # AuthMiddleware, RoleMiddleware, ThrottleMiddleware
│   │   └── Requests/           # Validasi FormRequest (User, Category, Complaint, Status)
│   ├── Interfaces/             # Kontrak Repository (*Interface)
│   ├── Models/                 # Model ORM (User, Category, Complaint)
│   ├── Providers/              # Binding Service Container (AppServiceProvider)
│   └── Repositories/           # Lapisan akses database PDO Prepared Statements
├── config/                     # Konfigurasi aplikasi & database
├── core/                       # Mesin inti native (Router, Container, Model, DB, Security, RateLimiter, Api)
├── database/
│   └── pengaduan_sekolah.sql   # Skema SQL, Foreign Key, & data seeder awal
├── resources/
│   ├── css/                    # Design tokens (main.css) & animasi GPU (motion.css)
│   ├── js/                     # ES6 Web Components SPA (core, components, layouts, pages, services, stores, utils)
│   └── views/                  # Cangkang tunggal SPA (welcome.php)
├── routes/web.php              # Definisi rute SPA & API beserta proteksi UserRole
├── .htaccess                   # Proteksi direktori sensitif & URL rewrite Apache
└── index.php                   # Front Controller utama (Single Entry Point)
```

---

## Instalasi & Akun Uji Praktik

1. **Impor Database:** Jalankan MySQL (XAMPP / Laragon), lalu impor file `database/pengaduan_sekolah.sql` melalui phpMyAdmin atau CLI MySQL.
2. **Jalankan Server Lokal:**
   - **PHP Built-in Server:** jalankan `php -S 127.0.0.1:8000` di folder proyek, lalu buka `http://127.0.0.1:8000/`.
   - **XAMPP / Laragon:** letakkan folder di `htdocs/` atau `www/`, lalu akses `http://localhost/pengaduan_sekolah/`.

| Role | Username | Password | Kegunaan Pengujian |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Kelola akun, kelola kategori, pantau seluruh pengaduan |
| **Petugas** | `petugas` | `petugas123` | Lihat seluruh pengaduan & ubah status (`Baru`/`Diproses`/`Selesai`) |
| **Pelapor 1** | `pelapor1` | `pelapor123` | Buat pengaduan baru & pantau laporan milik Pelapor 1 |
| **Pelapor 2** | `pelapor2` | `pelapor123` | Uji isolasi hak akses (tidak dapat melihat laporan Pelapor 1) |

---

## Lisensi

Repositori ini merupakan proyek praktik **Rekayasa Perangkat Lunak — SMK PGRI 2 Ponorogo**. Seluruh hak cipta dilindungi.

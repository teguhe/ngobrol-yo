# Step-by-Step Execution Prompts

---

### Prompt Tahap 1: Backend Agent (Migrasi DB & API Foundation)
```markdown
Sebagai Backend Specialist Agent, buka direktori `/backend`.
1. Siapkan skrip SQL migrasi MariaDB sesuai DDL dan Stored Procedures yang tertuang di `prd.md`.
2. Buat koneksi database pool menggunakan SQLAlchemy / PyMySQL yang secara eksklusif memanggil Stored Procedures (`CALL sp_sync_google_user`, `CALL sp_create_chat_session`, dll). Tolak penggunaan raw SQL string.
3. Buat middleware verifikasi Firebase Auth Token untuk mengamankan endpoint dan mengidentifikasi user `teguhe@gmail.com` sebagai super admin.
4. Buat endpoint REST API `/api/auth/sync`, `/api/personas`, dan `/api/topics`.
```

---

### Prompt Tahap 2: Backend Agent (Core Chat & AI Pipeline)
```markdown
Sebagai Backend Specialist Agent, lanjutkan pembuatan modul percakapan di `/backend`:
1. Buat endpoint `POST /api/sessions/create` yang menerima payload: persona_id, dialect (US/UK), topic_type (preset/custom), topic_title. Simpan sesi menggunakan `sp_create_chat_session`.
2. Buat endpoint `POST /api/sessions/{session_id}/message`:
   - Hubungkan ke inference LLM dengan system prompt yang disesuaikan dengan kepribadian persona dan dialek yang dipilih (US vs UK idiom/vocabulary).
   - Minta LLM memberikan respon percakapan alami sekaligus analisis singkat jika ada kekeliruan tata bahasa (grammar/vocab).
   - Simpan pesan pengguna dan pesan balasan ke database via `sp_save_session_message`.
3. Buat endpoint `GET /api/history` dan `GET /api/history/{session_uuid}` dengan proteksi kepemilikan data (IDOR prevention).
```

---

### Prompt Tahap 3: Frontend Agent (UI Scaffolding & Neobrutalism Design)
```markdown
Sebagai Frontend Specialist Agent, buka direktori `/frontend`.
1. Konfigurasikan Tailwind CSS untuk mendukung tema Neobrutalism (border tebal hitam, custom box-shadow solid `shadow-[4px_4px_0px_#000]`, warna latar `#F4F0EA`, aksen `#FACC15`, `#4EFA8B`, `#38BDF8`, `#FF6B6B`).
2. Buat komponen Navbar dengan:
   - Brand header TalkVibe.
   - Profile Dropdown di pojok kanan atas yang menampilkan foto akun Google, nama, email, status badge super admin, serta tombol Sign Out Neobrutalism coral.
3. Buat Dashboard Hero Jumbotron dengan greeting: `Selamat Datang, [User Name] 👋` dan ringkasan sesi.
4. Buat Modal About App Neobrutalism yang menampilkan info:
   - Developer: Teguh Prasetyo
   - Email: teguhe@gmail.com
   - Telegram: @teguhe
```

---

### Prompt Tahap 4: Frontend Agent (Wizard Konfigurasi & Room Chat Interaktif)
```markdown
Sebagai Frontend Specialist Agent, selesaikan antarmuka latihan interaktif:
1. Buat form setup latihan:
   - Pilihan Persona: Grid kartu Neobrutalism dengan avatar emoji dan deskripsi gaya bicara.
   - Pilihan Dialek: Toggle pilihan English (US) vs English (UK).
   - Pilihan Tema: Pilihan topik preset ditambah opsi input form teks untuk tema kustom.
2. Buat halaman Room Percakapan:
   - Area transkrip chat (bubble user vs bubble AI).
   - Integrasi Web Speech API (tombol mic untuk Speech-to-Text).
   - Text-to-Speech otomatis membaca pesan AI dengan parameter suara aksen US atau UK.
   - Badge floating untuk saran perbaikan grammar.
3. Buat halaman Riwayat Sesi lengkap dengan tombol Cetak Transkrip yang rapi untuk kertas F4 dan A4 (`@media print`).
```

---

### Prompt Tahap 5: AppSec & QA Reviewer Agent
```markdown
Sebagai AppSec & QA Reviewer Agent:
1. Uji endpoint backend: Pastikan user hanya dapat melihat transkrip sesi miliknya sendiri dan validasi token Firebase bekerja sempurna.
2. Pastikan tidak ada dynamic query SQL yang rentan SQLi; seluruhnya wajib melalui Stored Procedures MariaDB.
3. Verifikasi hak akses admin log hanya dapat diakses saat login dengan email `teguhe@gmail.com`.
4. Uji input custom topic dengan payload karakter khusus/HTML untuk memastikan tidak terjadi celah XSS.
```

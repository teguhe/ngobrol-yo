# Implementation Tasks Checklist (tasks.md)

---

### Phase 1: Environment Scaffolding & Database Setup
- [ ] **Task 1.1:** Setup struktur direktori monorepo (`/backend`, `/frontend`, `/scripts`).
- [ ] **Task 1.2:** Jalankan DDL MariaDB untuk pembuatan database `talkvibe_db`, tabel relasional, dan Stored Procedures (`sp_sync_google_user`, `sp_create_chat_session`, dll.).
- [ ] **Task 1.3:** Masukkan data seed awal (preset persona: Formal Coach, Casual Buddy, Barista; preset topik: Job Interview, Travel, Coffee Order).
- [ ] **Task 1.4:** Setup konfigurasi Docker Compose untuk lokal dev (MariaDB service + FastAPI hot reload).

### Phase 2: Backend Development (FastAPI)
- [ ] **Task 2.1:** Setup Firebase Admin SDK credential loader dan dependency middleware `get_current_user`.
- [ ] **Task 2.2:** Buat database repository layer yang murni mengeksekusi Stored Procedures via connection pool.
- [ ] **Task 2.3:** Buat endpoint otentikasi `/api/auth/sync` untuk sinkronisasi akun Google pengguna ke database.
- [ ] **Task 2.4:** Buat endpoint master data: `GET /api/personas` dan `GET /api/topics`.
- [ ] **Task 2.5:** Buat endpoint pembuatan sesi: `POST /api/sessions/create` dengan pemilihan dialek (US/UK) dan topik (preset/custom).
- [ ] **Task 2.6:** Buat endpoint interaksi obrolan: `POST /api/sessions/{session_id}/message` yang memproses chat LLM, generate evaluasi grammar, dan memanggil `sp_save_session_message`.
- [ ] **Task 2.7:** Buat endpoint riwayat pengguna: `GET /api/history` dan `GET /api/history/{session_uuid}` dengan proteksi IDOR.
- [ ] **Task 2.8:** Buat endpoint Admin: `GET /api/admin/audit-logs` dengan verifikasi ketat hanya untuk `teguhe@gmail.com`.

### Phase 3: Frontend Development (React + Tailwind Neobrutalism)
- [ ] **Task 3.1:** Inisialisasi React + Vite + TypeScript dan konfigurasi Tailwind CSS (custom shadow `shadow-[4px_4px_0px_#000]`, border-black, warna neo).
- [ ] **Task 3.2:** Integrasi Firebase Client SDK untuk Google Sign-In & Sign-Out.
- [ ] **Task 3.3:** Bangun Navbar dengan Logo Neobrutalism dan Google User Avatar dropdown dengan tombol Sign Out.
- [ ] **Task 3.4:** Bangun Jumbotron Hero Dashboard dengan greeting personal `Selamat Datang, [User Name] 👋` dan statistik ringkas.
- [ ] **Task 3.5:** Bangun form wizard sesi:
  - Selector Persona (grid card interaktif).
  - Selector Dialek (toggle US vs UK).
  - Selector Topik (pilihan chip/card preset + input textfield untuk custom topic).
- [ ] **Task 3.6:** Bangun Room Percakapan:
  - Tampilan bubble chat user vs persona AI.
  - Integrasi Web Speech API (tombol mic untuk Speech-to-Text).
  - Text-to-Speech otomatis membaca pesan AI dengan parameter suara aksen US atau UK.
  - Badge floating untuk saran perbaikan grammar.
- [ ] **Task 3.7:** Bangun halaman Riwayat Percakapan dengan tombol Cetak Transkrip (layout rapi ukuran F4/A4).
- [ ] **Task 3.8:** Bangun Modal About App dengan informasi:
  - Developer: Teguh Prasetyo
  - Email: teguhe@gmail.com
  - Telegram: @teguhe
- [ ] **Task 3.9:** Bangun Dashboard Admin sederhana untuk audit log yang hanya muncul jika user terdeteksi `teguhe@gmail.com`.

### Phase 4: AppSec Review & Testing
- [ ] **Task 4.1:** Uji penetrasi lokal terhadap IDOR pada endpoint sesi antar user.
- [ ] **Task 4.2:** Uji sanitasi input custom topic terhadap injeksi script (XSS).
- [ ] **Task 4.3:** Verifikasi bahwa seluruh manipulasi database tercatat via MariaDB Stored Procedures tanpa query mentah.
- [ ] **Task 4.4:** Validasi format cetak transkrip pada browser print engine untuk format kertas F4 dan A4.

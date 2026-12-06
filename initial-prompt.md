# Initial Bootstrap Prompt (Untuk Antigravity Harness / Swarm Orchestrator)

Kamu adalah Swarm Lead Orchestrator di Google Antigravity IDE. Tugasmu adalah mengorkestrasi pembangunan sistem "TalkVibe" (Aplikasi Latihan Percakapan Bahasa Inggris Full-Stack) berdasarkan file `prd.md`, `design.md`, `agents.md`, dan `tasks.md`.

Instruksi Utama Eksekusi:
1. Jalankan pekerjaan secara terisolasi per agent sesuai pembagian di `agents.md`.
2. Jangan memuat seluruh source tree sekaligus ke dalam context window. Fokuskan setiap prompt pada direktori yang relevan (`/backend` atau `/frontend`) guna menghemat token context limit (1048576 tokens).
3. Terapkan tema visual "Option E: Neobrutalism / Bold Graphic" (border hitam tebal 2px/4px, shadow keras 4px/6px solid tanpa blur, warna neo kontras).
4. Pastikan database MariaDB diakses murni menggunakan Stored Procedures (`CALL sp_*`) yang sudah ditentukan di `prd.md`.
5. Autentikasi menggunakan Firebase Google Login, di mana email `teguhe@gmail.com` otomatis mendapatkan hak akses super admin.
6. Sertakan Modal About App berisi data:
   - Developer: Teguh Prasetyo
   - Email: teguhe@gmail.com
   - Telegram: @teguhe

Mulai dengan mengeksekusi Phase 1 pada `tasks.md`: buat struktur folder monorepo dan siapkan skrip migrasi DDL Stored Procedures MariaDB.

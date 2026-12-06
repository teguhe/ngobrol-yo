# Antigravity Swarm Orchestration Specification (agents.md)

---

### 1. Swarm Overview
Dokumen ini mendefinisikan pembagian kerja multi-agent di Google Antigravity IDE untuk membangun platform **TalkVibe**. Setiap agent beroperasi dengan batasan ruang lingkup (*scope boundary*) ketat untuk menjaga efisiensi context token window (mencegah error token limit 1048576) dan memastikan kepatuhan standar keamanan Zero Trust.

---

### 2. Definisi Agent & Matriks Tanggung Jawab

#### Agent 1: Lead Swarm Orchestrator (Architect)
- **Fokus Scope:** Koordinasi keseluruhan file spec, graph dependency, validasi integrasi antar agent.
- **Tugas Utama:**
  - Menginisialisasi project scaffolding (Monorepo / backend + frontend folder).
  - Mengaudit integrasi API contract antara frontend dan backend.
  - Memverifikasi implementasi RBAC super admin `teguhe@gmail.com`.

#### Agent 2: Backend Specialist Agent (FastAPI & MariaDB)
- **Fokus Scope:** Folder `/backend`, skrip migrasi MariaDB Stored Procedures, API Endpoints, dan integrasi TTS/STT/LLM.
- **Tugas Utama:**
  - Mengonfigurasi engine koneksi MariaDB (SQLAlchemy / PyMySQL / aiomysql) murni memanggil Stored Procedures (`CALL sp_*`).
  - Mengimplementasikan middleware otentikasi Firebase Admin SDK (decode & verifikasi ID token).
  - Menyusun endpoint `/api/sessions`, `/api/chat`, `/api/history`, dan `/api/admin/logs`.
  - Mengintegrasikan logic prompt AI persona dengan dialek US vs UK (perbedaan slang, ejaan, dan parameter TTS voice engine).
  - Mengamankan API dengan Pydantic schemas, exception handler, dan audit logger terpusat.

#### Agent 3: Frontend Specialist Agent (React + Vite + Tailwind Neobrutalism)
- **Fokus Scope:** Folder `/frontend`, komponen UI Neobrutalism, state management, audio Web Speech API, dan integrasi Firebase Client SDK.
- **Tugas Utama:**
  - Menyiapkan konfigurasi Tailwind CSS dengan token Neobrutalism (border hitam tebal, hard shadows).
  - Membangun Navbar responsif dengan Google User Profile dropdown dan tombol Sign Out.
  - Membangun Form Seleksi: Persona AI Card Grid, Toggle Dialek US/UK, Preset & Custom Topic Input.
  - Membangun Room Chat interaktif dengan speech recognition input dan TTS auto-play.
  - Membangun Modal About App dengan kredit developer (Teguh Prasetyo, teguhe@gmail.com, @teguhe).
  - Mengonfigurasi CSS cetak `@media print` untuk ukuran F4 dan A4 pada halaman transkrip.

#### Agent 4: AppSec & QA Reviewer Agent
- **Fokus Scope:** Security audit, automated unit/integration tests, vulnerability scanning.
- **Tugas Utama:**
  - Menguji proteksi IDOR: Memastikan User A tidak dapat mengakses transkrip sesi milik User B.
  - Memastikan tidak ada dynamic raw SQL string concatenation di seluruh layer backend.
  - Memvalidasi proteksi XSS pada tampilan transkrip dan sanitasi input topik kustom.
  - Memverifikasi hak akses Super Admin terbatas secara ketat untuk `teguhe@gmail.com`.

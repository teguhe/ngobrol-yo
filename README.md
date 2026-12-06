# Ngobrol Yo

**Ngobrol Yo** adalah platform latihan percakapan Bahasa Inggris berbasis AI (*AI English Speaking Partner*) dengan antarmuka **Neobrutalism**, dukungan dialek **English (US)** dan **English (UK)**, serta fitur **Language Switcher (EN / ID)**.

## Fitur Utama

- **Autentikasi & Demo Mode**: Login dengan Google (Firebase Auth) atau **Continue in local demo mode** untuk mencoba langsung secara lokal.
- **Multi-Bahasa UI (`EN` / `ID`)**: Pengalih bahasa Inggris–Indonesia di Navbar dan halaman login (tersimpan di `localStorage`).
- **Partner AI (Persona) & Dialek**: Pilihan persona dengan gaya bicara berbeda, toggle dialek **US** vs **UK**, serta topik preset maupun topik kustom.
- **Room Percakapan Interaktif**:
  - Input suara (*Speech-to-Text*) dan pemutaran suara otomatis (*Text-to-Speech*) aksen US/UK melalui Web Speech API.
  - Analisis dan saran perbaikan *grammar* & *vocabulary* pada setiap pesan.
- **Riwayat Sesi & Cetak Transkrip**: Melihat riwayat percakapan dan mencetak transkrip dengan tata letak rapi untuk kertas **A4** dan **F4** (`@media print`).
- **Keamanan & Admin RBAC**:
  - Akses database MariaDB sepenuhnya melalui **Stored Procedures** (`CALL sp_*`) tanpa raw SQL.
  - Proteksi IDOR pada sesi & transkrip, sanitasi XSS pada input topik/pesan, serta halaman Audit Logs khusus Super Admin (`teguhe@gmail.com`).

## Struktur Proyek

```text
├── backend/
│   ├── app/                  # FastAPI app, auth, database pool, LLM, routers, schemas
│   ├── migrations/           # Skrip SQL DDL & Stored Procedures MariaDB (001_init_schema.sql)
│   ├── tests/                # Unit test keamanan (test_security.py)
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, HeroJumbotron, PracticeSetup, ChatRoom, HistoryPage, AboutModal, AdminLogs, ErrorBoundary
│   │   ├── data/             # Preset persona & topik (multi-bahasa)
│   │   ├── i18n/             # Kamus terjemahan EN / ID
│   │   └── services/         # API client & Firebase config
│   └── package.json
└── prd.md, design.md, agents.md, tasks.md
```

## Cara Menjalankan

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

> Untuk database MariaDB, jalankan skrip migrasi `backend/migrations/001_init_schema.sql` dan sesuaikan variabel di `backend/.env` (lihat `backend/.env.example`).

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Aplikasi dapat diakses di `http://localhost:5173/` dan API docs di `http://127.0.0.1:8000/docs`.

### 3. Menjalankan Pengujian

```powershell
# Backend security tests
backend\.venv\Scripts\python.exe -m pytest backend/tests/test_security.py -v

# Frontend production build
cd frontend
npm run build
```

## Developer

- **Nama**: Teguh Prasetyo
- **Email**: teguhe@gmail.com
- **Telegram**: @teguhe

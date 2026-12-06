# Product Requirements Document (PRD)
## Proyek: TalkVibe - Platform Latihan Percakapan Bahasa Inggris Interaktif

---

### 1. Eksekutif & Ringkasan Sistem
TalkVibe adalah platform web full-stack berbasis AI untuk melatih percakapan bahasa Inggris pengguna secara interaktif. Pengguna dapat memilih partner bicara AI dengan karakter dan aksen yang berbeda (US vs UK), memilih skenario percakapan terpandu atau membuat topik sendiri, serta menerima feedback tata bahasa dan kosakata secara realtime. Platform ini dilengkapi audit log terisolasi, panel admin analitik, dan autentikasi terpusat menggunakan Google Identity.

---

### 2. Sasaran & Key Performance Indicators (KPI)
- **Latensi Percakapan AI:** Respons audio & teks kembali ke pengguna dalam < 1.5 detik.
- **Data Isolation & Integrity:** Seluruh query mutasi dan pembacaan data percakapan dijalankan melalui MariaDB Stored Procedures terisolasi tanpa dynamic SQL string concatenation.
- **Keamanan Zero Trust:** Validasi token otentikasi di setiap endpoint, penolakan akses lintas pengguna (IDOR prevention), dan audit trail terpusat.

---

### 3. Peran Pengguna (User Roles & RBAC Matrix)
| Peran | Deskripsi | Hak Akses |
| :--- | :--- | :--- |
| **Guest** | Pengunjung belum login | Hanya dapat melihat landing page, demo fitur, dan tombol Login Google. |
| **Learner** | Pengguna terdaftar via Google | Memilih persona, memilih dialek (US/UK), memilih/membuat topik, melakukan sesi chat/voice, melihat riwayat percakapan sendiri. |
| **Super Admin** (`teguhe@gmail.com`) | Pengelola sistem utama | Mengakses dashboard admin, analitik aktivitas global, audit log keamanan, serta manajemen preset persona dan topik. |

---

### 4. Spesifikasi Fitur Utama
1. **Autentikasi & Profil:**
   - Sign-in with Google menggunakan Firebase Authentication.
   - Sinkronisasi profil: Nama, Email, Foto Profil Google.
   - Navbar kanan atas dengan foto profil dropdown dan tombol Sign Out.
   - Pengecekan otomatis role Super Admin untuk email `teguhe@gmail.com`.
2. **Dashboard & Jumbotron:**
   - Greeting dinamis: `Selamat Datang, [User Name] 👋`.
   - Statistik latihan pribadi: Jumlah sesi, total menit percakapan, skor rata-rata grammar.
3. **Konfigurasi Sesi Percakapan:**
   - **Pilihan Persona AI:** Formal Business Coach, Friendly Cafe Barista, Casual Travel Buddy, Tech Interviewer.
   - **Pilihan Dialek:** English (US) vs English (UK) — memengaruhi aksen suara TTS (Web Speech API / Cloud TTS) dan penyesuaian idiom/ejaan (misal: *color* vs *colour*, *apartment* vs *flat*).
   - **Pemilihan Tema/Topik:** Pilihan topik siap pakai (e.g., Job Interview, Airport Check-in, Coffee Shop Chat) atau opsi input tema kustom bebas.
4. **Sesi Latihan Interaktif (Room Chat & Voice):**
   - Dukungan input teks dan input suara (Web Speech Speech-to-Text).
   - Respon AI kontekstual sesuai kepribadian persona dan dialek yang dipilih.
   - Fitur evaluasi inline: Penjelasan koreksi grammar instan per giliran bicara.
   - Text-to-Speech (TTS) otomatis untuk melatih listening comprehension.
5. **Riwayat & Evaluasi Sesi:**
   - Penyimpanan riwayat transkrip lengkap di database.
   - Rangkuman performa setelah sesi diakhiri: Vocabulary suggestions, fluency tips, grammar highlights.
6. **Admin Dashboard (Khusus Super Admin):**
   - Global activity logs, total pengguna aktif, log kesalahan API, statistik topik terpopuler.
7. **Modal About App & Credits:**
   - Nama Developer: Teguh Prasetyo
   - Email: teguhe@gmail.com
   - Telegram: @teguhe

---

### 5. Arsitektur Keamanan Komprehensif (Defense-in-Depth)
1. **SQL Injection & Database Isolation:**
   - Akses tabel MariaDB secara langsung diblokir untuk user aplikasi.
   - Seluruh operasi Create, Read, Update, Delete diwajibkan menggunakan **MariaDB Stored Procedures**.
   - Sanitasi input menggunakan typed parameterized inputs pada koneksi pool backend.
2. **Identity, Authentication & Token Hardening:**
   - Verifikasi Firebase ID Token pada middleware backend (FastAPI HTTPBearer dependency).
   - Validasi masa aktif token; penolakan expired/revoked credentials.
   - Role verification diekstrak langsung dari token yang tervalidasi atau tabel `users` internal, bukan dari payload request client.
3. **Broken Object Level Authorization (BOLA/IDOR Prevention):**
   - Pengambilan transkrip dan riwayat sesi mewajibkan pengecekan `WHERE session_id = ? AND user_id = current_authenticated_user_id`.
   - Super admin (`teguhe@gmail.com`) memiliki bypass terotorisasi dengan pencatatan audit log otomatis.
4. **Cross-Site Scripting (XSS) & Input Hygiene:**
   - Sanitasi input tema kustom dan transkrip chat menggunakan Pydantic validator di backend dan escaping kontekstual React di frontend.
   - Penerapan Content Security Policy (CSP): `default-src 'self'`.
5. **Rate Limiting & Abuse Prevention:**
   - SlowAPI / Token-Bucket rate limiter pada endpoint inferensi LLM dan sesi percakapan untuk mencegah quota exhaustion (15 request/menit per user).
6. **Audit Trail & Logging:**
   - Format log append-only: Menyimpan timestamp ISO 8601, user email, IP address, action type, dan response status tanpa mengekspos PII rahasia atau bearer tokens.

---

### 6. Skema Database & Stored Procedures (MariaDB DDL)
```sql
CREATE DATABASE IF NOT EXISTS talkvibe_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE talkvibe_db;

-- Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firebase_uid VARCHAR(128) NOT NULL UNIQUE,
    email VARCHAR(191) NOT NULL UNIQUE,
    display_name VARCHAR(150),
    avatar_url TEXT,
    role ENUM('learner', 'super_admin') DEFAULT 'learner',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_uid (firebase_uid)
) ENGINE=InnoDB;

-- Tabel Personas
CREATE TABLE IF NOT EXISTS personas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    avatar_emoji VARCHAR(10),
    system_prompt TEXT NOT NULL,
    is_active TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- Tabel Chat Sessions
CREATE TABLE IF NOT EXISTS chat_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_uuid VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    persona_id INT NOT NULL,
    dialect ENUM('US', 'UK') NOT NULL DEFAULT 'US',
    topic_type ENUM('preset', 'custom') NOT NULL,
    topic_title VARCHAR(200) NOT NULL,
    status ENUM('active', 'completed') DEFAULT 'active',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (persona_id) REFERENCES personas(id),
    INDEX idx_user_sessions (user_id, started_at)
) ENGINE=InnoDB;

-- Tabel Transkrip Pesan
CREATE TABLE IF NOT EXISTS session_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    sender ENUM('user', 'ai') NOT NULL,
    message_text TEXT NOT NULL,
    grammar_feedback TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE,
    INDEX idx_session_msg (session_id, created_at)
) ENGINE=InnoDB;

-- Tabel Audit Trail
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(191),
    ip_address VARCHAR(45),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_time (created_at)
) ENGINE=InnoDB;

-- STORED PROCEDURE: Login / Sync Google User
DELIMITER //
CREATE PROCEDURE sp_sync_google_user(
    IN p_firebase_uid VARCHAR(128),
    IN p_email VARCHAR(191),
    IN p_display_name VARCHAR(150),
    IN p_avatar_url TEXT
)
BEGIN
    DECLARE v_role VARCHAR(20);
    IF p_email = 'teguhe@gmail.com' THEN
        SET v_role = 'super_admin';
    ELSE
        SET v_role = 'learner';
    END IF;

    INSERT INTO users (firebase_uid, email, display_name, avatar_url, role, last_login)
    VALUES (p_firebase_uid, p_email, p_display_name, p_avatar_url, v_role, NOW())
    ON DUPLICATE KEY UPDATE
        display_name = VALUES(display_name),
        avatar_url = VALUES(avatar_url),
        last_login = NOW(),
        role = IF(email = 'teguhe@gmail.com', 'super_admin', role);

    SELECT id, firebase_uid, email, display_name, avatar_url, role
    FROM users WHERE firebase_uid = p_firebase_uid;
END //

-- STORED PROCEDURE: Buat Sesi Baru
CREATE PROCEDURE sp_create_chat_session(
    IN p_user_id INT,
    IN p_persona_id INT,
    IN p_dialect VARCHAR(5),
    IN p_topic_type VARCHAR(10),
    IN p_topic_title VARCHAR(200),
    IN p_session_uuid VARCHAR(64)
)
BEGIN
    INSERT INTO chat_sessions (session_uuid, user_id, persona_id, dialect, topic_type, topic_title, status)
    VALUES (p_session_uuid, p_user_id, p_persona_id, p_dialect, p_topic_type, p_topic_title, 'active');

    SELECT LAST_INSERT_ID() AS session_id, p_session_uuid AS session_uuid;
END //

-- STORED PROCEDURE: Simpan Pesan Percakapan
CREATE PROCEDURE sp_save_session_message(
    IN p_session_id INT,
    IN p_sender VARCHAR(10),
    IN p_message_text TEXT,
    IN p_feedback TEXT
)
BEGIN
    INSERT INTO session_messages (session_id, sender, message_text, grammar_feedback)
    VALUES (p_session_id, p_sender, p_message_text, p_feedback);
    
    SELECT LAST_INSERT_ID() AS message_id;
END //

-- STORED PROCEDURE: Ambil Riwayat Sesi Pengguna (IDOR Protected)
CREATE PROCEDURE sp_get_user_sessions(
    IN p_user_id INT
)
BEGIN
    SELECT cs.id, cs.session_uuid, cs.dialect, cs.topic_type, cs.topic_title, cs.status, cs.started_at, cs.ended_at,
           p.name AS persona_name, p.avatar_emoji,
           COUNT(sm.id) AS total_messages
    FROM chat_sessions cs
    JOIN personas p ON cs.persona_id = p.id
    LEFT JOIN session_messages sm ON cs.id = sm.session_id
    WHERE cs.user_id = p_user_id
    GROUP BY cs.id
    ORDER BY cs.started_at DESC;
END //

-- STORED PROCEDURE: Audit Logger
CREATE PROCEDURE sp_log_audit(
    IN p_email VARCHAR(191),
    IN p_ip VARCHAR(45),
    IN p_action VARCHAR(100),
    IN p_details TEXT
)
BEGIN
    INSERT INTO audit_logs (user_email, ip_address, action, details)
    VALUES (p_email, p_ip, p_action, p_details);
END //
DELIMITER ;
```

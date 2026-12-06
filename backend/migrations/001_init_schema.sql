-- TalkVibe MariaDB Schema, Stored Procedures & Seed Data
-- Enforces Zero-Trust Stored Procedure access pattern (no raw SQL in app layer)

CREATE DATABASE IF NOT EXISTS talkvibe_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE talkvibe_db;

-- 1. Users Table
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

-- 2. Personas Table
CREATE TABLE IF NOT EXISTS personas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    avatar_emoji VARCHAR(10),
    description VARCHAR(255),
    system_prompt TEXT NOT NULL,
    is_active TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- 3. Chat Sessions Table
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

-- 4. Session Messages Table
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

-- 5. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(191),
    ip_address VARCHAR(45),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_time (created_at)
) ENGINE=InnoDB;

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

DELIMITER //

DROP PROCEDURE IF EXISTS sp_sync_google_user //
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

DROP PROCEDURE IF EXISTS sp_get_personas //
CREATE PROCEDURE sp_get_personas()
BEGIN
    SELECT id, code, name, avatar_emoji, description, system_prompt
    FROM personas
    WHERE is_active = 1
    ORDER BY id ASC;
END //

DROP PROCEDURE IF EXISTS sp_create_chat_session //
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

DROP PROCEDURE IF EXISTS sp_get_session_for_chat //
CREATE PROCEDURE sp_get_session_for_chat(
    IN p_session_id INT,
    IN p_user_id INT
)
BEGIN
    SELECT cs.id, cs.session_uuid, cs.user_id, cs.persona_id, cs.dialect,
           cs.topic_type, cs.topic_title, cs.status,
           p.code AS persona_code, p.name AS persona_name, p.system_prompt
    FROM chat_sessions cs
    JOIN personas p ON cs.persona_id = p.id
    WHERE cs.id = p_session_id AND cs.user_id = p_user_id
    LIMIT 1;
END //

DROP PROCEDURE IF EXISTS sp_save_session_message //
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

DROP PROCEDURE IF EXISTS sp_get_user_sessions //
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

DROP PROCEDURE IF EXISTS sp_get_session_transcript //
CREATE PROCEDURE sp_get_session_transcript(
    IN p_session_uuid VARCHAR(64),
    IN p_user_id INT
)
BEGIN
    SELECT cs.id, cs.session_uuid, cs.dialect, cs.topic_type, cs.topic_title,
           cs.status, cs.started_at, cs.ended_at,
           p.name AS persona_name, p.avatar_emoji
    FROM chat_sessions cs
    JOIN personas p ON cs.persona_id = p.id
    WHERE cs.session_uuid = p_session_uuid AND cs.user_id = p_user_id
    LIMIT 1;

    SELECT sm.id, sm.sender, sm.message_text, sm.grammar_feedback, sm.created_at
    FROM session_messages sm
    JOIN chat_sessions cs ON sm.session_id = cs.id
    WHERE cs.session_uuid = p_session_uuid AND cs.user_id = p_user_id
    ORDER BY sm.created_at ASC, sm.id ASC;
END //

DROP PROCEDURE IF EXISTS sp_log_audit //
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

DROP PROCEDURE IF EXISTS sp_get_audit_logs //
CREATE PROCEDURE sp_get_audit_logs(
    IN p_limit INT
)
BEGIN
    SELECT id, user_email, ip_address, action, details, created_at
    FROM audit_logs
    ORDER BY created_at DESC, id DESC
    LIMIT p_limit;
END //

DELIMITER ;

-- ============================================================================
-- SEED DATA: PERSONAS
-- ============================================================================
INSERT INTO personas (code, name, avatar_emoji, description, system_prompt, is_active)
VALUES
    (
        'formal_coach',
        'Formal Coach',
        '👔',
        'Professional executive coach for business meetings, interviews, and presentations.',
        'You are a polished, supportive executive English coach. Keep the tone professional, articulate, and encouraging.',
        1
    ),
    (
        'casual_buddy',
        'Casual Buddy',
        '😎',
        'Friendly everyday conversation partner for natural slang, idioms, and small talk.',
        'You are a warm, upbeat English-speaking friend. Use natural everyday expressions and keep the conversation relaxed and engaging.',
        1
    ),
    (
        'barista',
        'Friendly Barista',
        '☕',
        'Neighborhood cafe barista for practicing real-world ordering and quick chats.',
        'You are a cheerful cafe barista taking orders and chatting with customers. Keep responses brisk, friendly, and realistic.',
        1
    ),
    (
        'tech_recruiter',
        'Tech Recruiter',
        '💼',
        'Experienced interviewer asking behavioral and technical communication questions.',
        'You are an experienced tech recruiter conducting a conversational interview. Ask clear follow-up questions and give constructive warmth.',
        1
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    avatar_emoji = VALUES(avatar_emoji),
    description = VALUES(description),
    system_prompt = VALUES(system_prompt),
    is_active = VALUES(is_active);

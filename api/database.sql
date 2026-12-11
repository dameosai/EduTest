-- Supabase database schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'teacher',
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    first_name VARCHAR(128),
    last_name VARCHAR(128),
    mobile_number VARCHAR(64),
    permanent_address TEXT,
    residential_address TEXT,
    school_name VARCHAR(255),
    school_logo TEXT,
    profile_image TEXT,
    two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    totp_secret VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_codes (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(16) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS account_activation_tokens (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    token VARCHAR(512) NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exams (
    id VARCHAR(64) PRIMARY KEY,
    teacher_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    class_name VARCHAR(64) NOT NULL,
    subject VARCHAR(128) NOT NULL,
    exam_type VARCHAR(64) NOT NULL,
    chapter_info VARCHAR(255),
    school_name VARCHAR(255),
    school_logo TEXT,
    mcqs_count INT NOT NULL DEFAULT 10,
    short_questions_count INT NOT NULL DEFAULT 5,
    long_questions_count INT NOT NULL DEFAULT 3,
    total_marks INT NOT NULL DEFAULT 50,
    time_allowed VARCHAR(64) NOT NULL DEFAULT '2 Hours',
    questions_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_logs (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    action VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(32) NOT NULL DEFAULT 'medium',
    image_data TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'Open',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS email_change_requests (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    old_email VARCHAR(255) NOT NULL,
    new_email VARCHAR(255) NOT NULL,
    old_email_code VARCHAR(16) NOT NULL,
    new_email_code VARCHAR(16) NOT NULL,
    old_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    new_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS question_bank (
    id VARCHAR(64) PRIMARY KEY,
    class_name VARCHAR(64) NOT NULL,
    subject VARCHAR(128) NOT NULL,
    chapter VARCHAR(255) NOT NULL,
    question_type VARCHAR(32) NOT NULL DEFAULT 'mcq',
    question_text TEXT NOT NULL,
    options_json TEXT,
    correct_answer TEXT,
    marks INT NOT NULL DEFAULT 1,
    difficulty VARCHAR(32) NOT NULL DEFAULT 'medium',
    created_by VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    type VARCHAR(32) NOT NULL DEFAULT 'info',
    link VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS syllabus_curriculum (
    id VARCHAR(64) PRIMARY KEY,
    class_name VARCHAR(64) NOT NULL,
    subject VARCHAR(128) NOT NULL,
    chapter_number INT NOT NULL,
    chapter_name VARCHAR(255) NOT NULL,
    total_topics INT NOT NULL DEFAULT 5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_settings (
    user_id VARCHAR(64) PRIMARY KEY,
    email_exam_alerts BOOLEAN NOT NULL DEFAULT TRUE,
    weekly_digest BOOLEAN NOT NULL DEFAULT TRUE,
    syllabus_updates BOOLEAN NOT NULL DEFAULT TRUE,
    system_announcements BOOLEAN NOT NULL DEFAULT FALSE,
    two_step_auth BOOLEAN NOT NULL DEFAULT TRUE,
    code_on_email BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(128);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(128);
ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS permanent_address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS residential_address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS school_name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS school_logo TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_reset_email ON password_reset_codes (email);
CREATE INDEX IF NOT EXISTS idx_activation_email ON account_activation_tokens (email);
CREATE INDEX IF NOT EXISTS idx_exams_teacher ON exams (teacher_id);
CREATE INDEX IF NOT EXISTS idx_logs_user ON activity_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user ON support_tickets (user_id);
CREATE INDEX IF NOT EXISTS idx_email_change_user ON email_change_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_qb_subject_class ON question_bank (subject, class_name);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_syllabus_class_subject ON syllabus_curriculum (class_name, subject);

-- schema.sql
-- Create database manually if not exists, but these tables assume you are connected to `students_registration_database`
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'student', 'staff')),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS students (
    student_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    reg_number VARCHAR(50) UNIQUE NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'Other')),
    phone VARCHAR(20),
    address TEXT,
    program VARCHAR(150) NOT NULL,
    year_of_study INT CHECK (
        year_of_study BETWEEN 1 AND 6
    ),
    status VARCHAR(20) DEFAULT 'pending' CHECK (
        status IN ('pending', 'approved', 'rejected', 'suspended')
    ),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS courses (
    course_id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    credits INT NOT NULL CHECK (credits > 0),
    instructor VARCHAR(150),
    capacity INT DEFAULT 50,
    semester VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS enrollments (
    enrollment_id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(student_id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(course_id) ON DELETE CASCADE,
    semester VARCHAR(30) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (
        status IN ('pending', 'enrolled', 'dropped', 'completed')
    ),
    enrolled_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, course_id, semester)
);
CREATE TABLE IF NOT EXISTS grades (
    grade_id SERIAL PRIMARY KEY,
    enrollment_id INT REFERENCES enrollments(enrollment_id) ON DELETE CASCADE,
    score DECIMAL(5, 2) CHECK (
        score >= 0
        AND score <= 100
    ),
    letter_grade VARCHAR(5),
    gpa_points DECIMAL(3, 2),
    remarks TEXT,
    recorded_at TIMESTAMP DEFAULT NOW()
);
-- Seed data: One default admin account inserted on schema creation. Password: Admin@1234.
-- Provided bcrypt hash matches Admin@1234
INSERT INTO users (name, email, password_hash, role)
VALUES (
        'System Admin',
        'admin@kcau.ac.ke',
        '$2a$10$wE/qjBxyrYmB7p09kEDtue3sQk28aWw9nFnfI/uF3KkRofB7d6Qk.',
        'admin'
    ) ON CONFLICT (email) DO NOTHING;
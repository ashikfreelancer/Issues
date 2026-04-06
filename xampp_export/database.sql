-- Database creation script for XAMPP (MySQL)
CREATE DATABASE IF NOT EXISTS branch_sync;
USE branch_sync;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('branch', 'admin', 'super_admin') NOT NULL,
    branch_id VARCHAR(50),
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issues table
CREATE TABLE IF NOT EXISTS issues (
    id INT AUTO_INCREMENT PRIMARY KEY,
    branch_id VARCHAR(50) NOT NULL,
    branch_name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('pending', 'admin_approved', 'successful') DEFAULT 'pending',
    admin_approved_by VARCHAR(255),
    super_admin_approved_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default super admin
INSERT INTO users (name, email, phone, password, role, is_approved) 
VALUES ('Super Admin Sarah', 'sarah@example.com', '01711111111', 'Password123!', 'super_admin', TRUE)
ON DUPLICATE KEY UPDATE name=name;

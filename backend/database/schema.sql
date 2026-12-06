-- Struktur database portofolio kelompok (disederhanakan: hanya admins & projects)
CREATE DATABASE IF NOT EXISTS portfolio_kelompok6;
USE portfolio_kelompok6;

CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  owner         ENUM('azriel', 'alif', 'ismi', 'dito', 'alvin') NOT NULL,
  slug          VARCHAR(150) NOT NULL,
  title         VARCHAR(150) NOT NULL,
  description   TEXT,
  thumbnail_url VARCHAR(255),
  repo_url      VARCHAR(255),
  demo_url      VARCHAR(255),
  tech_stack    VARCHAR(255),               -- dipisah koma, mis. "Vue,Express"
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_owner_slug (owner, slug)
);

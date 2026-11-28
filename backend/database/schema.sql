-- Struktur database portofolio kelompok
CREATE DATABASE IF NOT EXISTS portfolio_kelompok;
USE portfolio_kelompok;

CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS members (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  slug       VARCHAR(100) NOT NULL UNIQUE,  -- dipakai di URL, mis. /anggota-1
  role       VARCHAR(100),
  avatar_url VARCHAR(255),
  bio        TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(150) NOT NULL,
  description   TEXT,
  thumbnail_url VARCHAR(255),
  repo_url      VARCHAR(255),
  demo_url      VARCHAR(255),
  tech_stack    VARCHAR(255),               -- dipisah koma, mis. "Vue,Express"
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Relasi many-to-many: 1 project bisa dimiliki beberapa anggota
CREATE TABLE IF NOT EXISTS project_members (
  project_id INT NOT NULL,
  member_id  INT NOT NULL,
  PRIMARY KEY (project_id, member_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (member_id)  REFERENCES members(id)  ON DELETE CASCADE
);

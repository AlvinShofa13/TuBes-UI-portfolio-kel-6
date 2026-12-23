-- Struktur database portofolio kelompok (disesuaikan dengan format dito-projects.json)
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
  category      VARCHAR(100) NOT NULL,
  period        VARCHAR(100),
  role          VARCHAR(100),
  summary       TEXT NOT NULL,
  background    TEXT,
  objective     TEXT,
  features      TEXT,                       -- disimpan sebagai JSON array string
  tech_stack    TEXT,                       -- disimpan sebagai JSON array string
  contribution  TEXT,
  visual_label  VARCHAR(255),
  image_url     VARCHAR(255),               -- foto pertama (kompatibilitas lama)
  images        TEXT,                       -- JSON array URL foto, maksimal 5
  repo_url      VARCHAR(255),
  demo_url      VARCHAR(255),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_owner_slug (owner, slug)
);

-- Relasi kolaborasi project ke lebih dari satu anggota.
-- projects.owner tetap menjadi pemilik utama/creator agar kompatibel.
CREATE TABLE IF NOT EXISTS project_members (
  project_id INT NOT NULL,
  owner      ENUM('azriel', 'alif', 'ismi', 'dito', 'alvin') NOT NULL,
  PRIMARY KEY (project_id, owner),
  CONSTRAINT fk_project_members_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS member_profiles (
  owner      ENUM('azriel', 'alif', 'ismi', 'dito', 'alvin') PRIMARY KEY,
  photo      VARCHAR(500) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS experiences (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  owner            ENUM('azriel', 'alif', 'ismi', 'dito', 'alvin') NOT NULL,
  role             VARCHAR(150) NOT NULL,
  organization     VARCHAR(150) NOT NULL,
  location         VARCHAR(150),
  period           VARCHAR(100),
  type             VARCHAR(60),
  description      TEXT,
  responsibilities TEXT,                    -- JSON array string
  tags             TEXT,                    -- JSON array string
  evidence_images  TEXT,                    -- JSON array string [{ src, caption }]
  current          TINYINT(1) NOT NULL DEFAULT 0,
  sort_order       INT NOT NULL DEFAULT 0,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_owner_experience (owner, role, organization)
);

CREATE TABLE IF NOT EXISTS skills (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  owner      ENUM('azriel', 'alif', 'ismi', 'dito', 'alvin') NOT NULL,
  name       VARCHAR(150) NOT NULL,
  category   VARCHAR(100) NOT NULL DEFAULT 'Technical',
  level      VARCHAR(60),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_owner_skill (owner, name)
);

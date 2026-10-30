CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4;
USE library_db;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','admin') NOT NULL DEFAULT 'user',
  is_blocked    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE books (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  author           VARCHAR(150) NOT NULL,
  category         VARCHAR(100) NOT NULL,
  description      TEXT,
  total_copies     INT UNSIGNED NOT NULL DEFAULT 1,
  available_copies INT UNSIGNED NOT NULL DEFAULT 1,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_copies CHECK (available_copies <= total_copies)
) ENGINE=InnoDB;


CREATE TABLE borrow_requests (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  book_id      INT UNSIGNED NOT NULL,
  status       ENUM('pending','approved','rejected','returned') NOT NULL DEFAULT 'pending',
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  decided_by   INT UNSIGNED NULL,
  decided_at   DATETIME NULL,
  due_date     DATETIME NULL,
  returned_at  DATETIME NULL,
  CONSTRAINT fk_requests_user  FOREIGN KEY (user_id)    REFERENCES users(id),
  CONSTRAINT fk_requests_book  FOREIGN KEY (book_id)    REFERENCES books(id),
  CONSTRAINT fk_requests_admin FOREIGN KEY (decided_by) REFERENCES users(id)
) ENGINE=InnoDB;

DROP USER IF EXISTS 'admin'@'localhost';
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'StrongPassword';
GRANT SELECT, INSERT, UPDATE, DELETE ON home_budget.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;

DROP DATABASE IF EXISTS home_budget;
CREATE DATABASE home_budget CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE home_budget;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
    name VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    lastname VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    username VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL UNIQUE,
    email VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('income', 'expense') NOT NULL DEFAULT 'expense',
  color CHAR(7) NOT NULL DEFAULT '#808080',
  UNIQUE KEY uq_categories_user_id (user_id, id),
  UNIQUE KEY uq_categories_user_name_type (user_id, name, type),
  CONSTRAINT fk_categories_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  category_id INT NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  amount INT NOT NULL,
  transaction_date DATE NOT NULL,
  title VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_transactions_positive_amount CHECK (amount > 0),
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_transactions_category_owner
    FOREIGN KEY (user_id, category_id)
    REFERENCES categories(user_id, id) ON DELETE RESTRICT,
  INDEX idx_transactions_user_date (user_id, transaction_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  expires_at BIGINT NOT NULL,
  data MEDIUMTEXT NOT NULL,
  INDEX idx_sessions_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (name, lastname, username, email, password_hash)
VALUES ('Test','User','test','test@example.com','$2a$12$LYqnxiwQPROxhUQU.0mBq.3YBG6DgqEpEjYi0B.JaZE9K43cyUJqi');

INSERT INTO categories (user_id, name, type, color) VALUES
(1, 'Income', 'income', '#22c55e'),
(1, 'Additional income', 'income', '#14b8a6'),
(1, 'Food', 'expense', '#f97316'),
(1, 'Transport', 'expense', '#0ea5e9'),
(1, 'Bills', 'expense', '#8b5cf6'),
(1, 'Home', 'expense', '#64748b'),
(1, 'Health', 'expense', '#ec4899'),
(1, 'Entertaiment', 'expense', '#eab308'),
(1, 'Shoping', 'expense', '#84cc16');

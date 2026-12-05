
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
    password_hash VARCHAR(255) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'pln',
    disabled BOOLEAN NOT NULL DEFAULT FALSE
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
  category_id INT NULL,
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

CREATE TABLE IF NOT EXISTS budgets (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  category_id INT NOT NULL,
  month DATE NOT NULL,
  limit_amount INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  disabled BOOLEAN DEFAULT FALSE,
  UNIQUE KEY uq_budgets_user_category_month (user_id, category_id, month),
  CONSTRAINT chk_budgets_positive_limit CHECK (limit_amount > 0),
  CONSTRAINT fk_budgets_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_budgets_category_owner
    FOREIGN KEY (user_id, category_id)
    REFERENCES categories(user_id, id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  expires_at BIGINT NOT NULL,
  data MEDIUMTEXT NOT NULL,
  INDEX idx_sessions_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (name, lastname, username, email, password_hash)
VALUES ('Michaelo','Capullo','test','test@example.com','$2a$12$LYqnxiwQPROxhUQU.0mBq.3YBG6DgqEpEjYi0B.JaZE9K43cyUJqi');

INSERT INTO categories (user_id, name, type, color) VALUES
(1, 'categories.names.income', 'income', '#22c55e'),
(1, 'categories.names.additional_income', 'income', '#14b8a6'),
(1, 'categories.names.food', 'expense', '#f97316'),
(1, 'categories.names.transport', 'expense', '#0ea5e9'),
(1, 'categories.names.bills', 'expense', '#8b5cf6'),
(1, 'categories.names.home', 'expense', '#64748b'),
(1, 'categories.names.health', 'expense', '#ec4899'),
(1, 'categories.names.entertainment', 'expense', '#eab308'),
(1, 'categories.names.shopping', 'expense', '#84cc16');

INSERT INTO transactions (user_id, category_id, type, amount, transaction_date, title) VALUES
(1, 1, 'income',  1520000, '2026-10-16', 'Moje saldo bankowe'),
(1, 1, 'income',  520000, '2026-11-01', 'Wypłata'),
(1, 6, 'expense', 180000, '2026-11-02', 'Czynsz'),
(1, 3, 'expense',  28500, '2026-11-03', 'Zakupy spożywcze'),
(1, 4, 'expense',   4500, '2026-11-04', 'Bilet autobusowy'),
(1, 2, 'income',   35000, '2026-11-05', 'Sprzedaż używanych rzeczy'),
(1, 5, 'expense',  12900, '2026-11-06', 'Internet i telefon'),
(1, 4, 'expense',  15700, '2026-11-07', 'Paliwo'),
(1, 3, 'expense',  32400, '2026-11-08', 'Zakupy spożywcze'),
(1, 7, 'expense',   8900, '2026-11-09', 'Leki'),
(1, 2, 'income',   12000, '2026-11-10', 'Zwrot za wspólny obiad'),
(1, 8, 'expense',  11500, '2026-11-11', 'Obiad na mieście'),
(1, 9, 'expense',  48900, '2026-11-12', 'Zakupy do domu'),
(1, 4, 'expense',   6200, '2026-11-13', 'Bilet kolejowy'),
(1, 7, 'expense',  22000, '2026-11-14', 'Wizyta u lekarza'),
(1, 1, 'income',   80000, '2026-11-15', 'Premia'),
(1, 3, 'expense',  18500, '2026-11-16', 'Zakupy spożywcze'),
(1, 5, 'expense',  25000, '2026-11-17', 'Rachunek za prąd'),
(1, 8, 'expense',   7500, '2026-11-18', 'Bilet do kina'),
(1, 3, 'expense',  14300, '2026-11-19', 'Zakupy spożywcze'),
(1, 9, 'expense',   9900, '2026-11-20', 'Kosmetyki'),
(1, 6, 'expense',  45000, '2026-11-03', 'Zakup wyposażenia do domu'),
(1, 4, 'expense',   3800, '2026-11-05', 'Bilet tramwajowy'),
(1, 3, 'expense',  21600, '2026-11-07', 'Zakupy na targu'),
(1, 7, 'expense',   6500, '2026-11-09', 'Witaminy'),
(1, 5, 'expense',  18000, '2026-11-10', 'Rachunek za wodę'),
(1, 8, 'expense',  24000, '2026-11-12', 'Wyjście do restauracji'),
(1, 9, 'expense',  32900, '2026-11-14', 'Buty'),
(1, 4, 'expense',  12000, '2026-11-16', 'Tankowanie samochodu'),
(1, 2, 'income',   20000, '2026-11-18', 'Drobne zlecenie'),
(1, 3, 'expense',  16700, '2026-11-21', 'Zakupy spożywcze'),
(1, 4, 'expense',   3800, '2026-11-22', 'Bilet tramwajowy'),
(1, 1, 'income',   80000, '2026-11-23', 'Premia'),
(1, 7, 'expense',   8900, '2026-11-25', 'Leki'),
(1, 3, 'expense',  18500, '2026-11-30', 'Zakupy spożywcze'),
(1, 7, 'expense',   6500, '2026-12-01', 'Witaminy'),
(1, 6, 'expense', 180000, '2026-12-02', 'Czynsz'),
(1, 4, 'expense',  15700, '2026-11-04', 'Paliwo'),
(1, 1, 'income',  520000, '2026-12-03', 'Wypłata'),
(1, 7, 'expense',  22000, '2026-12-07', 'Wizyta u lekarza'),
(1, 5, 'expense',  12900, '2026-12-03', 'Internet i telefon'),
(1, 8, 'expense',   7500, '2026-12-09', 'Bilet do kina');

INSERT INTO budgets (user_id, category_id, month, limit_amount) VALUES
(1, 3, '2026-11-01', 150000),
(1, 4, '2026-11-01', 70000),
(1, 8, '2026-11-01', 25000);

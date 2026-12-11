CREATE TABLE IF NOT EXISTS ov_example_greetings (
  account_id INT UNSIGNED NOT NULL,
  greetings INT UNSIGNED NOT NULL DEFAULT 0,
  last_at DATETIME(3) NOT NULL,
  PRIMARY KEY (account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

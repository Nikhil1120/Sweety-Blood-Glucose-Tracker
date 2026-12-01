-- Safe to run on a new database or on one that already has these tables.
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL, -- bcrypt hash
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS readings (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date  DATE NOT NULL,
  time_slot     VARCHAR(30) NOT NULL CHECK (time_slot IN
                  ('Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner')),
  value         INTEGER NOT NULL CHECK (value BETWEEN 40 AND 600),
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE readings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- One reading per slot per day (which also means at most 4 per day).
CREATE UNIQUE INDEX IF NOT EXISTS readings_user_date_slot_idx
  ON readings (user_id, reading_date, time_slot);

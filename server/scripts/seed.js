// Creates a demo user with sample readings. Safe to run more than once.
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const { SLOTS } = require("../src/constants");
const { format } = require("../src/utils/dates");

const DEMO = { name: "Demo User", email: "demo@sweety.com", password: "Demo@123" };
const BASE_VALUES = [98, 152, 138, 145];

const run = async () => {
  const hash = await bcrypt.hash(DEMO.password, 10);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = $1, password = $3
     RETURNING id`,
    [DEMO.name, DEMO.email, hash]
  );
  const userId = rows[0].id;
  await pool.query("DELETE FROM readings WHERE user_id = $1", [userId]);

  // From the 1st of last month up to today, so every report has data.
  const now = new Date();
  const day = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  for (let i = 0; day <= now; i += 1, day.setDate(day.getDate() + 1)) {
    const date = format(day.getFullYear(), day.getMonth(), day.getDate());
    for (const [index, slot] of SLOTS.entries()) {
      const value = BASE_VALUES[index] + ((i * 7 + index * 11) % 31) - 15;
      await pool.query(
        "INSERT INTO readings (user_id, reading_date, time_slot, value) VALUES ($1, $2, $3, $4)",
        [userId, date, slot, value]
      );
    }
  }
  console.log(`Seeded. Log in with ${DEMO.email} / ${DEMO.password}`);
};

run()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

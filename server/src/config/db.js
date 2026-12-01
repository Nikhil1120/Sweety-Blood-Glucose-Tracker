const { Pool, types } = require("pg");

// Return DATE columns as "YYYY-MM-DD" strings. By default pg creates a Date at
// local midnight, which shows up as the previous day in India (UTC+5:30).
types.setTypeParser(types.builtins.DATE, (value) => value);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL error:", error);
});

module.exports = pool;

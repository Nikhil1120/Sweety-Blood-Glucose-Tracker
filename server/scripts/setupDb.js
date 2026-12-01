// Creates the tables. Usage: npm run db:setup
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../src/config/db");

const run = async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8"));
  console.log("Database tables are ready.");
};

run()
  .catch((error) => {
    console.error("Setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

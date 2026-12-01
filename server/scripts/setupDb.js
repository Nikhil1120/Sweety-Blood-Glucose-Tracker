// Creates the tables. Usage: npm run db:setup
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../src/config/db");

// Where we are connecting, without the user name or password.
const describeTarget = () => {
  const url = process.env.DATABASE_URL;
  if (!url) return "DATABASE_URL is NOT SET";
  try {
    const { hostname, port } = new URL(url);
    return `host=${hostname} port=${port || 5432}`;
  } catch {
    return "DATABASE_URL is not a valid URL";
  }
};

const run = async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8"));
  console.log("Database tables are ready.");
};

run()
  .catch((error) => {
    // Some connection errors have an empty message, so print the code too.
    console.error("Setup failed:", error.code || "", error.message);
    console.error(describeTarget());
    process.exitCode = 1;
  })
  .finally(() => pool.end());
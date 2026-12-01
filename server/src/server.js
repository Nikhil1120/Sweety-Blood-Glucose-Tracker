require("dotenv").config();

const missing = ["DATABASE_URL", "JWT_SECRET"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")} (see .env.example)`);
  process.exit(1);
}

const app = require("./app");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Sweety server running on port ${PORT}`);
  console.log(`API docs: http://localhost:${PORT}/docs`);
});

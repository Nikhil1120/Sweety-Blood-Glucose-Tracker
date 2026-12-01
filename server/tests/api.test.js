// End-to-end API tests. They run only when TEST_DATABASE_URL is set.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const request = require("supertest");

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;
process.env.JWT_SECRET = "test-secret";

const app = require("../src/app");
const pool = require("../src/config/db");

(url ? describe : describe.skip)("API", () => {
  let asha;
  let ravi;

  const register = async (email) => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test", email, password: "secret123" });
    return { Authorization: `Bearer ${res.body.token}` };
  };

  const add = (auth, slot, value, date = "2026-10-15") =>
    request(app).post("/api/readings").set(auth).send({ date, slot, value });

  beforeAll(async () => {
    await pool.query(fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8"));
    await pool.query("TRUNCATE users RESTART IDENTITY CASCADE");
    asha = await register("asha@test.com");
    ravi = await register("ravi@test.com");
  });

  afterAll(() => pool.end());

  test("stores a hashed password and rejects a wrong one", async () => {
    const { rows } = await pool.query("SELECT password FROM users WHERE email = 'asha@test.com'");
    expect(rows[0].password).toMatch(/^\$2/);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@test.com", password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  test("requires a token", async () => {
    expect((await request(app).get("/api/readings")).status).toBe(401);
  });

  test("keeps the date unchanged and allows one reading per slot", async () => {
    const first = await add(asha, "After lunch", 100);
    expect(first.status).toBe(201);
    expect(first.body.reading.reading_date).toBe("2026-10-15");

    const second = await add(asha, "After lunch", 110);
    expect(second.status).toBe(409);
    expect(second.body.message).toBe("You already have an After lunch reading for this date.");
  });

  test("allows 4 readings a day, not 5", async () => {
    await add(asha, "Morning (fasting)", 90);
    await add(asha, "After breakfast", 150);
    await add(asha, "After dinner", 141);

    const fifth = await add(asha, "After dinner", 120);
    expect(fifth.status).toBe(400);
    expect(fifth.body.message).toBe("You can add only 4 readings per day.");
  });

  test("calculates the daily report", async () => {
    const res = await request(app).get("/api/reports/daily?date=2026-10-15").set(asha);
    expect(res.body.report).toMatchObject({
      highest: 150, lowest: 90, average: 120.3, total_readings: 4,
    });
  });

  test("returns an empty report for a month without readings", async () => {
    const res = await request(app).get("/api/reports/monthly?date=2026-10-15").set(asha);
    expect(res.body.report).toMatchObject({ total_readings: 0, average: null });
  });

  test("hides readings from other users", async () => {
    const mine = await request(app).get("/api/readings").set(asha);
    const { id } = mine.body.readings[0];
    const body = { date: "2026-10-15", slot: "After lunch", value: 200 };

    expect((await request(app).get("/api/readings").set(ravi)).body.readings).toHaveLength(0);
    expect((await request(app).get(`/api/readings/${id}`).set(ravi)).status).toBe(404);
    expect((await request(app).put(`/api/readings/${id}`).set(ravi).send(body)).status).toBe(404);
    expect((await request(app).delete(`/api/readings/${id}`).set(ravi)).status).toBe(404);
  });
});

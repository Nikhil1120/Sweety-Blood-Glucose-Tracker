const { SLOTS } = require("../constants");

const json = (properties, required = Object.keys(properties)) => ({
  required: true,
  content: { "application/json": { schema: { type: "object", required, properties } } },
});

const text = (example) => ({ type: "string", example });

const readingBody = json({
  date: { type: "string", format: "date", example: "2026-11-30" },
  slot: { type: "string", enum: SLOTS, example: "After lunch" },
  value: { type: "integer", minimum: 40, maximum: 600, example: 140 },
});

const responses = (codes) =>
  Object.fromEntries(codes.map(([code, description]) => [code, { description }]));

const operation = (tag, summary, codes, extra = {}) => ({
  tags: [tag],
  summary,
  responses: responses(codes),
  ...extra,
});

const secured = { security: [{ bearerAuth: [] }] };
const idParam = { name: "id", in: "path", required: true, schema: { type: "integer" } };
const query = (name, schema, required = false) => ({ name, in: "query", required, schema });
const dateQuery = query("date", { type: "string", format: "date" }, true);

const report = (summary) =>
  operation("Reports", summary, [[200, "Report"], [400, "Invalid date"], [401, "Unauthorized"]], {
    ...secured,
    parameters: [dateQuery],
  });

module.exports = {
  openapi: "3.0.0",
  info: { title: "Sweety API", version: "1.0.0", description: "Blood Glucose Tracker REST APIs" },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  paths: {
    "/api/auth/register": {
      post: operation("Authentication", "Register a user",
        [[201, "Registered"], [400, "Validation error"], [409, "Email already registered"]],
        { requestBody: json({ name: text("Asha"), email: text("asha@example.com"), password: text("secret123") }) }),
    },
    "/api/auth/login": {
      post: operation("Authentication", "Log in and get a token",
        [[200, "Logged in"], [401, "Invalid email or password"]],
        { requestBody: json({ email: text("demo@sweety.com"), password: text("Demo@123") }) }),
    },
    "/api/auth/me": {
      get: operation("Authentication", "Current user", [[200, "User"], [401, "Unauthorized"]], secured),
    },
    "/api/readings": {
      get: operation("Readings", "List my readings", [[200, "Readings"], [401, "Unauthorized"]], {
        ...secured,
        parameters: [
          query("date", { type: "string", format: "date" }),
          query("page", { type: "integer", default: 1 }),
          query("limit", { type: "integer", default: 20 }),
        ],
      }),
      post: operation("Readings", "Add a reading",
        [[201, "Created"], [400, "Validation error"], [409, "Slot already used"]],
        { ...secured, requestBody: readingBody }),
    },
    "/api/readings/{id}": {
      get: operation("Readings", "Get one reading", [[200, "Reading"], [404, "Not found"]],
        { ...secured, parameters: [idParam] }),
      put: operation("Readings", "Update a reading",
        [[200, "Updated"], [400, "Validation error"], [404, "Not found"], [409, "Slot already used"]],
        { ...secured, parameters: [idParam], requestBody: readingBody }),
      delete: operation("Readings", "Delete a reading", [[200, "Deleted"], [404, "Not found"]],
        { ...secured, parameters: [idParam] }),
    },
    "/api/reports/daily": { get: report("Report for the selected date") },
    "/api/reports/month-to-date": { get: report("1st of the month to the selected date") },
    "/api/reports/monthly": { get: report("The whole previous month") },
  },
};

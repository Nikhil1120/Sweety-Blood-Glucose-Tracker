# Sweety – Blood Glucose Tracker

A patient records up to 4 blood glucose readings a day and views daily, month-to-date and previous-month reports.

**Stack:** React (Vite), Node.js, Express, PostgreSQL, JWT, bcrypt.

## Requirements
Node.js 22 or newer and PostgreSQL (tested with Node 22 and PostgreSQL 16).

## Set up the database
Create the database (in `psql` or pgAdmin):

```sql
CREATE DATABASE sweety;
CREATE DATABASE sweety_test; -- optional, only for API tests
```

## Server
```bash
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
# edit .env: database password and JWT_SECRET
npm run db:setup          # creates the tables
npm run seed              # demo user with sample readings
npm run dev               # http://localhost:5000
```

Demo login: `demo@sweety.com` / `Demo@123`. Running the seed again resets the demo user's readings.

API docs (Swagger UI): http://localhost:5000/docs. Log in there, then paste the token into **Authorize**.

## Client
In a second terminal:

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

To use a different API address, copy `client/.env.example` to `client/.env`.

## Tests
```bash
cd server && npm test     # validation and date ranges; API tests too if TEST_DATABASE_URL is set
cd client && npm test     # reading form (React Testing Library)
```

**The API tests delete all data in `TEST_DATABASE_URL`.** Never point it at your main database.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Sign up, log in |
| GET | /api/auth/me | Current user |
| GET, POST | /api/readings | List (`?page=1&limit=20&date=`), add |
| GET, PUT, DELETE | /api/readings/:id | View, edit, delete |
| GET | /api/reports/daily, /month-to-date, /monthly | Reports (`?date=YYYY-MM-DD`) |

## Screenshots
![Login](screenshots/1-login.png)
![Validation](screenshots/2-validation.png)
![Dashboard](screenshots/3-dashboard.png)
![Reports](screenshots/4-reports.png)

## Notes

### Assumptions
- "Today" is the local date of the browser and the server; both are assumed to be in the same time zone.
- "Monthly" means the whole month before the selected date.
- Passwords need at least 6 characters.
- Since each slot can be used once a day, a unique database index also enforces the 4-per-day limit.

### Bonus tasks done
Pagination, line chart (Recharts), frontend form tests.

### With more time
- Keep the token in an HttpOnly cookie instead of localStorage.
- Add rate limiting on login.
- Handle users in different time zones.
- Add database migrations and more tests for report screens.

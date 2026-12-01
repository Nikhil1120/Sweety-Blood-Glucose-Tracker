
const pool = require("../config/db");
const {
  isValidDate,
  today,
  monthToDateRange,
  previousMonthRange
} = require("../utils/dates");

const getDate = (req, res) => {
  const date = req.query.date;

  if (!isValidDate(date)) {
    res.status(400).json({
      success: false,
      message: "Please provide a valid date in YYYY-MM-DD format."
    });

    return null;
  }

  if (date > today()) {
    res.status(400).json({
      success: false,
      message: "Report date cannot be in the future."
    });

    return null;
  }

  return date;
};

const getReport = async (userId, startDate, endDate) => {
  const result = await pool.query(
    `SELECT
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value), 1)::float AS average,
       COUNT(*)::int AS total_readings
     FROM readings
     WHERE user_id = $1
     AND reading_date >= $2
     AND reading_date <= $3`,
    [userId, startDate, endDate]
  );

  return result.rows[0];
};

const getReadingsBetween = async (userId, startDate, endDate) => {
  const result = await pool.query(
    `SELECT id, reading_date, time_slot, value
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date,
       array_position(ARRAY['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'], time_slot::text)`,
    [userId, startDate, endDate]
  );

  return result.rows;
};

// DAILY REPORT
const getDailyReport = async (req, res) => {
  try {
    const date = getDate(req, res);
    if (!date) return;

    const stats = await getReport(
      req.user.id,
      date,
      date
    );

    const readings = await getReadingsBetween(req.user.id, date, date);

    res.json({
      success: true,
      report: {
        type: "daily",
        startDate: date,
        endDate: date,
        ...stats,
        readings
      }
    });

  } catch (error) {
    console.error("Daily report error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to generate daily report."
    });
  }
};

// MONTH TO DATE REPORT
const getMonthToDateReport = async (req, res) => {
  try {
    const date = getDate(req, res);
    if (!date) return;

    const { startDate, endDate } = monthToDateRange(date);

    const stats = await getReport(
      req.user.id,
      startDate,
      endDate
    );

    const readings = await getReadingsBetween(req.user.id, startDate, endDate);

    res.json({
      success: true,
      report: {
        type: "month-to-date",
        startDate,
        endDate,
        ...stats,
        readings // used by the chart
      }
    });

  } catch (error) {
    console.error("MTD report error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to generate month-to-date report."
    });
  }
};

// PREVIOUS MONTH REPORT
const getMonthlyReport = async (req, res) => {
  try {
    const date = getDate(req, res);
    if (!date) return;

    const { startDate, endDate } = previousMonthRange(date);

    const stats = await getReport(
      req.user.id,
      startDate,
      endDate
    );

    res.json({
      success: true,
      report: {
        type: "monthly",
        startDate,
        endDate,
        ...stats
      }
    });

  } catch (error) {
    console.error("Monthly report error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to generate monthly report."
    });
  }
};

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport
};

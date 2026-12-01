
const pool = require("../config/db");
const { duplicateSlotMessage } = require("../constants");
const { isValidDate } = require("../utils/dates");

// CREATE READING
const createReading = async (req, res) => {
  const client = await pool.connect();

  try {
    const { date, slot, value } = req.body;
    const userId = req.user.id;

    await client.query("BEGIN");

    // Lock user row to serialize daily reading creation.
    await client.query(
      "SELECT id FROM users WHERE id = $1 FOR UPDATE",
      [userId]
    );

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS total
       FROM readings
       WHERE user_id = $1 AND reading_date = $2`,
      [userId, date]
    );

    if (countResult.rows[0].total >= 4) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day."
      });
    }

    const duplicate = await client.query(
      `SELECT id FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND time_slot = $3`,
      [userId, date, slot]
    );

    if (duplicate.rows.length) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: duplicateSlotMessage(slot)
      });
    }

    const result = await client.query(
      `INSERT INTO readings
       (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, date, slot, value]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Reading added successfully.",
      reading: result.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot."
      });
    }

    console.error("Create reading error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to add reading."
    });

  } finally {
    client.release();
  }
};

// GET ALL READINGS
const getReadings = async (req, res) => {
  try {
    const { date, page = 1, limit = 20 } = req.query;

    if (date && !isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date."
      });
    }

    const pageNumber = Math.max(1, Number(page));
    const pageSize = Math.min(100, Math.max(1, Number(limit)));

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(pageSize)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters."
      });
    }

    const values = [req.user.id];
    let whereClause = "WHERE user_id = $1";

    if (date) {
      values.push(date);
      whereClause += ` AND reading_date = $${values.length}`;
    }

    const count = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM readings ${whereClause}`,
      values
    );

    values.push(pageSize);
    values.push((pageNumber - 1) * pageSize);

    const result = await pool.query(
      `SELECT * FROM readings
       ${whereClause}
       ORDER BY reading_date DESC,
         array_position(ARRAY['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'], time_slot::text)
       LIMIT $${values.length - 1}
       OFFSET $${values.length}`,
      values
    );

    res.json({
      success: true,
      readings: result.rows,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        total: count.rows[0].total,
        totalPages: Math.ceil(count.rows[0].total / pageSize)
      }
    });

  } catch (error) {
    console.error("Get readings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve readings."
    });
  }
};

// GET SINGLE READING
const getReading = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM readings
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Reading not found."
      });
    }

    res.json({
      success: true,
      reading: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve reading."
    });
  }
};

// UPDATE READING
const updateReading = async (req, res) => {
  const client = await pool.connect();

  try {
    const { date, slot, value } = req.body;
    const userId = req.user.id;
    const readingId = req.params.id;

    await client.query("BEGIN");

    await client.query(
      "SELECT id FROM users WHERE id = $1 FOR UPDATE",
      [userId]
    );

    const existing = await client.query(
      `SELECT id FROM readings
       WHERE id = $1 AND user_id = $2`,
      [readingId, userId]
    );

    if (!existing.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Reading not found."
      });
    }

    const duplicate = await client.query(
      `SELECT id FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND time_slot = $3
       AND id <> $4`,
      [userId, date, slot, readingId]
    );

    if (duplicate.rows.length) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: duplicateSlotMessage(slot)
      });
    }

    const count = await client.query(
      `SELECT COUNT(*)::int AS total
       FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND id <> $3`,
      [userId, date, readingId]
    );

    if (count.rows[0].total >= 4) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day."
      });
    }

    const result = await client.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [date, slot, value, readingId, userId]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Reading updated successfully.",
      reading: result.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot."
      });
    }

    console.error("Update reading error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update reading."
    });

  } finally {
    client.release();
  }
};

// DELETE READING
const deleteReading = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Reading not found."
      });
    }

    res.json({
      success: true,
      message: "Reading deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete reading."
    });
  }
};

module.exports = {
  createReading,
  getReadings,
  getReading,
  updateReading,
  deleteReading
};

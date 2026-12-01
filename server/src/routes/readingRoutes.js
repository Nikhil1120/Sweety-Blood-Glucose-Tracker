const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");

const {
  createReading,
  getReadings,
  getReading,
  updateReading,
  deleteReading
} = require("../controllers/readingController");

const validateReading = require("../validators/readingValidator");

router.use(authenticateUser);

router.param("id", (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    return res.status(404).json({ success: false, message: "Reading not found." });
  }
  next();
});

router.post("/", validateReading, createReading);
router.get("/", getReadings);
router.get("/:id", getReading);
router.put("/:id", validateReading, updateReading);
router.delete("/:id", deleteReading);

module.exports = router;
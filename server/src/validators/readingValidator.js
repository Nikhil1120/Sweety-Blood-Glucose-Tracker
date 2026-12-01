const { SLOTS } = require("../constants");
const { isValidDate, today } = require("../utils/dates");

// Returns the first error message, or null when the reading is valid.
const getReadingError = ({ date, slot, value } = {}) => {
  if (!isValidDate(date)) return "Please provide a valid date.";
  if (date > today()) return "Date cannot be in the future.";
  if (!SLOTS.includes(slot)) return "Please select a valid time slot.";

  const text = String(value ?? "").trim();
  if (!text) return "Please enter a glucose value.";

  const number = Number(text);
  if (!/^\d+$/.test(text) || number < 40 || number > 600) {
    return "Value must be between 40 and 600 mg/dl.";
  }
  return null;
};

const validateReading = (req, res, next) => {
  const message = getReadingError(req.body);
  if (message) return res.status(400).json({ success: false, message });
  next();
};

module.exports = validateReading;
module.exports.getReadingError = getReadingError;

import { useState } from "react";
import { addReading, errorMessage, today, updateReading } from "../services/api";

const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];

const validate = ({ date, value }) => {
  if (!date) return "Please select a date.";
  if (date > today()) return "Date cannot be in the future.";
  if (!value.trim()) return "Please enter a glucose value.";
  const number = Number(value);
  if (!Number.isInteger(number) || number < 40 || number > 600) {
    return "Value must be between 40 and 600 mg/dl.";
  }
  return "";
};

// The parent passes a new `key` when `reading` changes, which resets the form.
function ReadingForm({ reading, onSaved, onCancel }) {
  const [form, setForm] = useState({
    date: reading?.reading_date ?? today(),
    slot: reading?.time_slot ?? SLOTS[0],
    value: reading ? String(reading.value) : "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = validate(form);
    if (message) return setError(message);

    setSaving(true);
    try {
      const data = { ...form, value: Number(form.value) };
      if (reading) await updateReading(reading.id, data);
      else await addReading(data);

      setForm({ ...form, value: "" });
      onSaved(reading ? "Reading updated." : "Reading added.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <h2>{reading ? "Edit reading" : "Add reading"}</h2>
      <form className="reading-form" onSubmit={handleSubmit} noValidate>
        <label>
          Date
          <input type="date" name="date" max={today()} value={form.date} onChange={handleChange} />
        </label>
        <label>
          Time slot
          <select name="slot" value={form.slot} onChange={handleChange}>
            {SLOTS.map((slot) => (
              <option key={slot}>{slot}</option>
            ))}
          </select>
        </label>
        <label>
          Value (mg/dl)
          <input name="value" inputMode="numeric" value={form.value} onChange={handleChange} />
        </label>
        <button type="submit" className="button" disabled={saving}>
          {saving ? "Saving..." : reading ? "Update" : "Add"}
        </button>
        {reading && (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default ReadingForm;

// All dates are plain "YYYY-MM-DD" strings, so time zones cannot shift them.
const format = (year, monthIndex, day) =>
  new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

// Today's date on the machine running the server.
const today = () => {
  const now = new Date();
  return format(now.getFullYear(), now.getMonth(), now.getDate());
};

const monthToDateRange = (date) => ({
  startDate: `${date.slice(0, 7)}-01`,
  endDate: date,
});

const previousMonthRange = (date) => {
  const [year, month] = date.split("-").map(Number);
  return {
    startDate: format(year, month - 2, 1),
    endDate: format(year, month - 1, 0), // day 0 = last day of previous month
  };
};

module.exports = { format, isValidDate, today, monthToDateRange, previousMonthRange };

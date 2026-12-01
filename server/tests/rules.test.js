const { getReadingError } = require("../src/validators/readingValidator");
const { duplicateSlotMessage } = require("../src/constants");
const { monthToDateRange, previousMonthRange } = require("../src/utils/dates");

const reading = (changes) => ({ date: "2020-01-15", slot: "After lunch", value: 120, ...changes });

describe("reading validation", () => {
  test.each([40, 600, "120"])("accepts %p", (value) => {
    expect(getReadingError(reading({ value }))).toBeNull();
  });

  test("requires a value", () => {
    expect(getReadingError(reading({ value: "" }))).toBe("Please enter a glucose value.");
  });

  test.each([39, 601, 100.5, "abc", -50])("rejects %p", (value) => {
    expect(getReadingError(reading({ value }))).toBe("Value must be between 40 and 600 mg/dl.");
  });

  test("rejects a future date", () => {
    expect(getReadingError(reading({ date: "2999-01-01" }))).toBe("Date cannot be in the future.");
  });

  test("rejects a date that does not exist", () => {
    expect(getReadingError(reading({ date: "2026-02-30" }))).toBe("Please provide a valid date.");
  });

  test("uses the right article in the duplicate message", () => {
    expect(duplicateSlotMessage("After lunch")).toBe("You already have an After lunch reading for this date.");
    expect(duplicateSlotMessage("Morning (fasting)")).toMatch(/have a Morning/);
  });
});

describe("report date ranges", () => {
  test("month-to-date", () => {
    expect(monthToDateRange("2026-10-15")).toEqual({ startDate: "2026-10-01", endDate: "2026-10-15" });
  });

  test("previous month", () => {
    expect(previousMonthRange("2026-10-15")).toEqual({ startDate: "2026-09-01", endDate: "2026-09-30" });
  });

  test("previous month across a year and in a leap year", () => {
    expect(previousMonthRange("2026-01-10")).toEqual({ startDate: "2025-12-01", endDate: "2025-12-31" });
    expect(previousMonthRange("2028-03-05").endDate).toBe("2028-02-29");
  });
});

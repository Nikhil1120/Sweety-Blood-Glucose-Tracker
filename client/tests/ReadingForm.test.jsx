import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ReadingForm from "../src/components/ReadingForm";
import { addReading } from "../src/services/api";

vi.mock("../src/services/api", () => ({
  addReading: vi.fn(),
  updateReading: vi.fn(),
  today: () => "2026-10-15",
  errorMessage: (error) => error.response.data.message,
}));

const submit = async (value) => {
  const user = userEvent.setup();
  if (value) await user.type(screen.getByLabelText("Value (mg/dl)"), value);
  await user.click(screen.getByRole("button", { name: "Add" }));
};

describe("ReadingForm", () => {
  beforeEach(() => vi.resetAllMocks());
  afterEach(cleanup);

  test("asks for a value", async () => {
    render(<ReadingForm onSaved={vi.fn()} />);
    await submit();
    expect(screen.getByRole("alert").textContent).toBe("Please enter a glucose value.");
    expect(addReading).not.toHaveBeenCalled();
  });

  test("rejects a value outside 40 to 600", async () => {
    render(<ReadingForm onSaved={vi.fn()} />);
    await submit("601");
    expect(screen.getByRole("alert").textContent).toBe("Value must be between 40 and 600 mg/dl.");
    expect(addReading).not.toHaveBeenCalled();
  });

  test("saves a valid reading", async () => {
    const onSaved = vi.fn();
    render(<ReadingForm onSaved={onSaved} />);
    await submit("120");
    expect(addReading).toHaveBeenCalledWith({ date: "2026-10-15", slot: "Morning (fasting)", value: 120 });
    expect(onSaved).toHaveBeenCalledWith("Reading added.");
  });

  test("shows the server's error message", async () => {
    const message = "You already have a Morning (fasting) reading for this date.";
    addReading.mockRejectedValue({ response: { data: { message } } });
    render(<ReadingForm onSaved={vi.fn()} />);
    await submit("120");
    expect((await screen.findByRole("alert")).textContent).toBe(message);
  });
});

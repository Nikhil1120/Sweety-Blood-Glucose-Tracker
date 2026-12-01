import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate } from "../services/api";

const LINES = [
  { slot: "Morning (fasting)", color: "#257de0" },
  { slot: "After breakfast", color: "#f47230" },
  { slot: "After lunch", color: "#00b894" },
  { slot: "After dinner", color: "#f2a600" },
];

// One point per day, one line per time slot.
const toChartData = (readings) => {
  const days = {};
  for (const { reading_date: date, time_slot: slot, value } of readings) {
    days[date] ??= { date, day: Number(date.slice(8)) };
    days[date][slot] = value;
  }
  return Object.values(days).sort((a, b) => a.date.localeCompare(b.date));
};

function ReadingChart({ readings }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={toChartData(readings)} margin={{ top: 8, right: 8, left: -16 }}>
        <CartesianGrid stroke="#e5e7eb" vertical={false} />
        <XAxis dataKey="day" tickLine={false} />
        <YAxis unit="" tickLine={false} axisLine={false} domain={["auto", "auto"]} />
        <Tooltip labelFormatter={(_, items) => (items[0] ? formatDate(items[0].payload.date) : "")} />
        <Legend itemSorter={null} formatter={(name) => <span style={{ color: "#1f2937" }}>{name}</span>} />
        {LINES.map(({ slot, color }) => (
          <Line key={slot} dataKey={slot} stroke={color} strokeWidth={2} dot={{ r: 3 }} connectNulls />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export default ReadingChart;

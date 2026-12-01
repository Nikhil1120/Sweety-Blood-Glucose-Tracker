import StatCard from "./StatCard";
import { formatDate } from "../services/api";

function ReportCard({ title, report, children }) {
  const { startDate, endDate, total_readings: count } = report;
  const range =
    startDate === endDate
      ? formatDate(startDate)
      : `${formatDate(startDate)} – ${formatDate(endDate)}`;

  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="muted">{range}</p>

      {count === 0 ? (
        <p className="empty">No readings for this period yet.</p>
      ) : (
        <>
          <div className="stats">
            <StatCard label="Highest" value={report.highest} unit="mg/dl" />
            <StatCard label="Lowest" value={report.lowest} unit="mg/dl" />
            <StatCard label="Average" value={report.average.toFixed(1)} unit="mg/dl" />
            <StatCard label="Readings" value={count} />
          </div>
          {children}
        </>
      )}
    </section>
  );
}

export default ReportCard;

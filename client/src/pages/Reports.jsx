import { useEffect, useState } from "react";
import ReadingChart from "../components/ReadingChart";
import ReadingTable from "../components/ReadingTable";
import ReportCard from "../components/ReportCard";
import { errorMessage, getReport, today } from "../services/api";

const TYPES = [
  { type: "daily", title: "Daily" },
  { type: "month-to-date", title: "Month-to-date" },
  { type: "monthly", title: "Monthly (previous month)" },
];

function Reports() {
  const [date, setDate] = useState(today());
  // `result.date` tells us which date the loaded reports belong to.
  const [result, setResult] = useState({ date: "", reports: [], error: "" });

  useEffect(() => {
    if (!date) return;
    let ignore = false;

    Promise.all(TYPES.map(({ type }) => getReport(type, date)))
      .then((responses) => {
        if (ignore) return;
        setResult({ date, reports: responses.map((res) => res.data.report), error: "" });
      })
      .catch((err) => {
        if (!ignore) setResult({ date, reports: [], error: errorMessage(err) });
      });

    return () => {
      ignore = true;
    };
  }, [date]);

  const loading = date && result.date !== date;

  return (
    <>
      <h1>Reports</h1>
      <label className="date-picker">
        Selected date
        <input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>

      {!date && <p className="empty">Choose a date to see your reports.</p>}
      {loading && <p className="muted">Loading...</p>}
      {date && !loading && result.error && <p className="error">{result.error}</p>}

      {date &&
        !loading &&
        result.reports.map((report, index) => (
          <ReportCard key={report.type} title={TYPES[index].title} report={report}>
            {report.type === "daily" && <ReadingTable readings={report.readings} />}
            {report.type === "month-to-date" && (
              <>
                <ReadingChart readings={report.readings} />
                <details>
                  <summary>Show chart values as a table</summary>
                  <ReadingTable readings={report.readings} />
                </details>
              </>
            )}
          </ReportCard>
        ))}
    </>
  );
}

export default Reports;

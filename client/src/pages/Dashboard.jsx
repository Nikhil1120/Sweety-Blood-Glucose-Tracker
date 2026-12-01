import { useEffect, useState } from "react";
import ReadingForm from "../components/ReadingForm";
import ReadingTable from "../components/ReadingTable";
import {
  deleteReading,
  errorMessage,
  formatDate,
  getReading,
  getReadings,
} from "../services/api";

const PAGE_SIZE = 12;

function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [version, setVersion] = useState(0); // changing it reloads the list
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let ignore = false;

    getReadings({ page, limit: PAGE_SIZE })
      .then(({ data }) => {
        if (ignore) return;
        const pages = Math.max(1, data.pagination.totalPages);
        if (page > pages) return setPage(pages); // last row on a page was deleted
        setReadings(data.readings);
        setTotalPages(pages);
        setError("");
      })
      .catch((err) => !ignore && setError(errorMessage(err)))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [page, version]);

  const reload = () => setVersion((current) => current + 1);

  const handleSaved = (message) => {
    setEditing(null);
    setNotice(message);
    reload();
  };

  const handleEdit = async ({ id }) => {
    setNotice("");
    try {
      const { data } = await getReading(id);
      setEditing(data.reading);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleDelete = async (reading) => {
    const label = `${reading.time_slot} on ${formatDate(reading.reading_date)}`;
    if (!window.confirm(`Delete the ${label} reading?`)) return;

    try {
      await deleteReading(reading.id);
      if (editing?.id === reading.id) setEditing(null);
      setNotice("Reading deleted.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <h1>Dashboard</h1>

      <ReadingForm
        key={editing?.id ?? "new"}
        reading={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
      {notice && <p className="notice">{notice}</p>}

      <section className="card">
        <h2>My readings</h2>
        {error && <p className="error">{error}</p>}
        {loading && <p className="muted">Loading...</p>}
        {!loading && !error && readings.length === 0 && (
          <p className="empty">No readings yet. Add your first one above.</p>
        )}
        {readings.length > 0 && (
          <ReadingTable readings={readings} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        {totalPages > 1 && (
          <div className="pagination">
            <button type="button" className="button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button type="button" className="button secondary" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        )}
      </section>
    </>
  );
}

export default Dashboard;

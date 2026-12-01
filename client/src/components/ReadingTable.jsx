import { Pencil, Trash2 } from "lucide-react";
import { formatDate } from "../services/api";

// Edit and delete buttons appear only when the handlers are passed.
function ReadingTable({ readings, onEdit, onDelete }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time slot</th>
            <th>mg/dl</th>
            {onEdit && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id}>
              <td>{formatDate(reading.reading_date)}</td>
              <td>{reading.time_slot}</td>
              <td>{reading.value}</td>
              {onEdit && (
                <td className="actions">
                  <button type="button" aria-label="Edit reading" onClick={() => onEdit(reading)}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label="Delete reading" onClick={() => onDelete(reading)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReadingTable;

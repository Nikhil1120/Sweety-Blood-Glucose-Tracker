function StatCard({ label, value, unit }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      {unit && <span className="stat-unit">{unit}</span>}
    </div>
  );
}

export default StatCard;

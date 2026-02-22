export default function Sidebar({ stats }) {
  if (!stats) return null;

  return (
    <div style={style}>
      <h4>Taluk Summary</h4>
      <p><b>{stats.taluk}</b></p>
      <p>🔴 Severe: {stats.severe}</p>
      <p>🟠 Moderate: {stats.moderate}</p>
      <p>🟢 Low: {stats.low}</p>
      <hr />
      <p><b>Severe %:</b> {stats.severePct}%</p>
    </div>
  );
}

const style = {
  position: "absolute",
  top: "20px",
  right: "20px",
  zIndex: 1000,
  background: "white",
  padding: "12px",
  borderRadius: "8px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
  width: "200px",
};

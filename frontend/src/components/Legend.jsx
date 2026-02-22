export default function Legend({ filters, onToggle }) {
  return (
    <div style={style}>
      <b>Severity Filter</b>

      {Object.keys(filters).map((k) => (
        <div key={k}>
          <input
            type="checkbox"
            checked={filters[k]}
            onChange={() => onToggle(k)}
          />{" "}
          {label(k)}
        </div>
      ))}
    </div>
  );
}

function label(k) {
  if (k === "Severe") return "🔴 Severe";
  if (k === "Moderate") return "🟠 Moderate";
  return "🟢 Low";
}

const style = {
  position: "absolute",
  bottom: "20px",
  left: "20px",
  zIndex: 1000,
  background: "white",
  padding: "10px",
  borderRadius: "6px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
};

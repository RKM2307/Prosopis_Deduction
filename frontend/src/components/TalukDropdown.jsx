export default function TalukDropdown({
  taluks,
  selectedTaluk,
  onChange,
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: 20,
        zIndex: 1000,
        background: "white",
        padding: 10,
      }}
    >
      <select
        value={selectedTaluk}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="ALL">All Taluks</option>
        {taluks.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import MapView from "./components/MapView";
import TalukDropdown from "./components/TalukDropdown";
import Legend from "./components/Legend";

export default function App() {
  const [zones, setZones] = useState(null);
  const [selectedTaluk, setSelectedTaluk] = useState("ALL");

  const [severityFilter, setSeverityFilter] = useState({
    Severe: true,
    Moderate: true,
    Low: true,
  });

  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("/prosopis_zones.geojson")
      .then((r) => r.json())
      .then(setZones);
  }, []);

  const taluks = useMemo(() => {
    if (!zones) return [];
    return [
      ...new Set(
        zones.features
          .map((f) => f.properties.taluk)
          .filter(Boolean)
          .map((t) => t.trim())
      ),
    ].sort();
  }, [zones]);

  const toggleSeverity = (key) => {
    setSeverityFilter((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (!zones) return <div>Loading…</div>;

  return (
    <>
      <TalukDropdown
        taluks={taluks}
        selectedTaluk={selectedTaluk}
        onChange={setSelectedTaluk}
      />

      <Legend filters={severityFilter} onToggle={toggleSeverity} />

      <MapView
        zones={zones}
        selectedTaluk={selectedTaluk}
        severityFilter={severityFilter}
        onStatsUpdate={setStats}
      />

      {stats && (
        <div
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            background: "white",
            padding: 12,
            borderRadius: 8,
            zIndex: 1000,
          }}
        >
          <b>{stats.taluk}</b>
          <div>🔴 Severe: {stats.severe}</div>
          <div>🟠 Moderate: {stats.moderate}</div>
          <div>🟢 Low: {stats.low}</div>
          <div>Total: {stats.total}</div>
        </div>
      )}
    </>
  );
}

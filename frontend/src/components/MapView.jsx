import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "",
  iconUrl: "",
  shadowUrl: "",
});

const colors = {
  Severe: "#d32f2f",
  Moderate: "#f57c00",
  Low: "#388e3c",
};

function AutoZoom({ features, selectedTaluk }) {
  const map = useMap();
  const prevTaluk = useRef(null);

  useEffect(() => {
    if (!features.length) return;
    if (prevTaluk.current === selectedTaluk) return;

    const bounds = L.geoJSON(features).getBounds();
    if (bounds.isValid()) {
      map.flyToBounds(bounds, {
        padding: [60, 60],
        maxZoom: 12,
      });
    }

    prevTaluk.current = selectedTaluk;
  }, [features, selectedTaluk, map]);

  return null;
}

export default function MapView({
  zones,
  selectedTaluk,
  severityFilter,
  onStatsUpdate,
}) {
  const [geoKey, setGeoKey] = useState(0);

  const filteredFeatures = useMemo(() => {
    return zones.features.filter((f) => {
      const talukOk =
        selectedTaluk === "ALL" ||
        f.properties.taluk.trim() === selectedTaluk;

      const severityOk = severityFilter[f.properties.severity];

      return talukOk && severityOk;
    });
  }, [zones, selectedTaluk, severityFilter]);

  useEffect(() => {
    setGeoKey((k) => k + 1);
  }, [selectedTaluk, severityFilter]);

  useEffect(() => {
    const s = { severe: 0, moderate: 0, low: 0 };
    filteredFeatures.forEach((f) => {
      if (f.properties.severity === "Severe") s.severe++;
      if (f.properties.severity === "Moderate") s.moderate++;
      if (f.properties.severity === "Low") s.low++;
    });

    onStatsUpdate({
      taluk: selectedTaluk,
      ...s,
      total: filteredFeatures.length,
    });
  }, [filteredFeatures, selectedTaluk, onStatsUpdate]);

  return (
    <MapContainer
      center={[8.8, 78.1]}
      zoom={9}
      minZoom={7}
      style={{ height: "100vh", width: "100vw" }}
      preferCanvas
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <AutoZoom
        features={filteredFeatures}
        selectedTaluk={selectedTaluk}
      />

      <GeoJSON
        key={geoKey}
        data={{
          type: "FeatureCollection",
          features: filteredFeatures,
        }}
        pointToLayer={(f, latlng) =>
          L.circleMarker(latlng, {
            radius: 3,
            fillColor: colors[f.properties.severity],
            fillOpacity: 0.75,
            stroke: false,
          })
        }
      />
    </MapContainer>
  );
}

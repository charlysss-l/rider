import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [14.4297, 120.9367]; // Imus, Cavite

function Fit({ pickup, destination }) {
  const map = useMap();
  const key = [pickup?.lat, pickup?.lng, destination?.lat, destination?.lng].join(",");

  useEffect(() => {
    if (pickup && destination) {
      map.fitBounds(
        [
          [pickup.lat, pickup.lng],
          [destination.lat, destination.lng],
        ],
        { padding: [40, 40] }
      );
    } else if (pickup || destination) {
      const p = pickup || destination;
      map.setView([p.lat, p.lng], 15);
    }
  }, [map, key]);

  return null;
}

const dot = (color) => ({ color: "#ffffff", weight: 3, fillColor: color, fillOpacity: 1 });

export default function RideMap({ pickup, destination, path, km, rider }) {
  return (
    <div className="relative isolate h-56 rounded-2xl border border-line overflow-hidden mb-4">
      <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          referrerPolicy="strict-origin-when-cross-origin"
          maxZoom={19}
        />

        {path?.length > 1 && (
          <Polyline
            positions={path.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: "#00a84f", weight: 5, opacity: 0.95 }}
          />
        )}

        {pickup && <CircleMarker center={[pickup.lat, pickup.lng]} radius={9} pathOptions={dot("#00a84f")} />}
        {destination && (
          <CircleMarker center={[destination.lat, destination.lng]} radius={9} pathOptions={dot("#e5484d")} />
        )}
        {rider && <CircleMarker center={[rider.lat, rider.lng]} radius={9} pathOptions={dot("#2563eb")} />}

        <Fit pickup={pickup} destination={destination} />
      </MapContainer>

      {km != null && (
        <span className="absolute left-3 top-3 z-[1000] px-3 py-1 rounded-full bg-card border border-line text-xs font-semibold text-ink shadow">
          {km.toFixed(1)} km
        </span>
      )}
    </div>
  );
}

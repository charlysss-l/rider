import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [14.4297, 120.9367]; // Imus, Cavite

function Fit({ pickup, destination }) {
  const map = useMap();

  useEffect(() => {
    if (pickup && destination) {
      map.fitBounds(
        [
          [pickup.lat, pickup.lng],
          [destination.lat, destination.lng],
        ],
        { padding: [40, 40], maxZoom: 15 }
      );
    } else if (pickup || destination) {
      const point = pickup || destination;
      map.setView([point.lat, point.lng], 15);
    }
  }, [
    map,
    pickup?.lat,
    pickup?.lng,
    destination?.lat,
    destination?.lng,
  ]);

  return null;
}

const dot = (color) => ({
  color: "#ffffff",
  weight: 3,
  fillColor: color,
  fillOpacity: 1,
});

export default function RideMap({ pickup, destination, path, km, rider }) {
  return (
    <div className="relative isolate z-0 w-full min-w-0 max-w-full h-48 sm:h-60 md:h-64 lg:h-72 rounded-2xl border border-line overflow-hidden my-6 bg-card">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={12}
        className="relative z-0 w-full h-full"
        style={{ height: "100%", width: "100%", position: "relative", zIndex: 0 }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          referrerPolicy="strict-origin-when-cross-origin"
          maxZoom={19}
        />

        {path?.length > 1 && (
          <Polyline
            positions={path.map((point) => [point.lat, point.lng])}
            pathOptions={{ color: "#00a84f", weight: 5, opacity: 0.95 }}
          />
        )}

        {pickup && (
          <CircleMarker
            center={[pickup.lat, pickup.lng]}
            radius={9}
            pathOptions={dot("#00a84f")}
          />
        )}

        {destination && (
          <CircleMarker
            center={[destination.lat, destination.lng]}
            radius={9}
            pathOptions={dot("#e5484d")}
          />
        )}

        {rider && (
          <CircleMarker
            center={[rider.lat, rider.lng]}
            radius={9}
            pathOptions={dot("#2563eb")}
          />
        )}

        <Fit pickup={pickup} destination={destination} />
      </MapContainer>

      {km != null && (
        <span className="absolute left-3 top-3 z-13 px-3 py-1 rounded-full bg-card border border-line text-xs font-semibold text-ink shadow pointer-events-none">
          {km.toFixed(1)} km
        </span>
      )}
    </div>
  );
}

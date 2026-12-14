import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions && positions.length >= 2) {
      map.fitBounds(positions, { padding: [40, 40] });
    } else if (positions && positions.length === 1) {
      map.setView(positions[0], 13);
    }
  }, [positions, map]);
  return null;
}

export default function MapView({ pickup, drop, geometry, height = 320 }) {
  const center = pickup ? [pickup.lat, pickup.lon] : [12.9716, 77.5946]; // Bangalore default
  const positions = [];
  if (pickup) positions.push([pickup.lat, pickup.lon]);
  if (drop) positions.push([drop.lat, drop.lon]);

  let routePositions = null;
  if (geometry?.coordinates) {
    routePositions = geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  }

  return (
    <div style={{ height, borderRadius: 12, overflow: 'hidden' }} className="shadow-sm">
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {pickup && <Marker position={[pickup.lat, pickup.lon]} />}
        {drop && <Marker position={[drop.lat, drop.lon]} />}
        {routePositions && <Polyline positions={routePositions} color="#00a86b" weight={5} />}
        <FitBounds positions={routePositions || positions} />
      </MapContainer>
    </div>
  );
}

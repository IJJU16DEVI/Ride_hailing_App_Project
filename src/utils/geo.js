const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const OSRM = 'https://router.project-osrm.org/route/v1/driving';

export async function searchPlaces(query) {
  if (!query || query.length < 3) return [];
  const url = `${NOMINATIM}?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  if (!res.ok) return [];
  const data = await res.json();
  return data.map((d) => ({
    display: d.display_name,
    lat: parseFloat(d.lat),
    lon: parseFloat(d.lon),
    state: d.address?.state || d.address?.region || '',
    city: d.address?.city || d.address?.town || d.address?.village || '',
  }));
}

export async function getRoute(pickup, drop) {
  const url = `${OSRM}/${pickup.lon},${pickup.lat};${drop.lon},${drop.lat}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Route failed');
  const data = await res.json();
  if (!data.routes || !data.routes[0]) throw new Error('No route');
  const route = data.routes[0];
  return {
    distanceKm: +(route.distance / 1000).toFixed(1),
    durationMin: Math.round(route.duration / 60),
    geometry: route.geometry,
  };
}

// Pricing: Bike / Auto / Car, Local vs Intercity
export function calculateFare(distanceKm, vehicle, isIntercity) {
  const rates = {
    Bike: { base: 25, perKm: 8, intercityMultiplier: 1.15 },
    Auto: { base: 40, perKm: 12, intercityMultiplier: 1.2 },
    Car: { base: 60, perKm: 18, intercityMultiplier: 1.25 },
  };
  const r = rates[vehicle] || rates.Car;
  let fare = r.base + distanceKm * r.perKm;
  if (isIntercity) fare *= r.intercityMultiplier;
  // night surcharge simplified (optional)
  const hour = new Date().getHours();
  if (hour >= 22 || hour < 6) fare *= 1.2;
  return Math.round(fare);
}

export const DRIVER_POOL = [
  { name: 'Rahul Sharma', rating: 4.9, trips: 1240, vehicle: 'Bike', plate: 'KA 01 AB 1234', photo: 'https://i.pravatar.cc/150?u=rahul' },
  { name: 'Priya Nair', rating: 4.8, trips: 980, vehicle: 'Auto', plate: 'KA 05 CD 5678', photo: 'https://i.pravatar.cc/150?u=priya' },
  { name: 'Amit Patel', rating: 4.7, trips: 2100, vehicle: 'Car', plate: 'KA 03 EF 9012', photo: 'https://i.pravatar.cc/150?u=amit' },
  { name: 'Sneha Reddy', rating: 4.9, trips: 1560, vehicle: 'Car', plate: 'TS 09 GH 3456', photo: 'https://i.pravatar.cc/150?u=sneha' },
  { name: 'Vikram Singh', rating: 4.6, trips: 870, vehicle: 'Bike', plate: 'MH 12 IJ 7890', photo: 'https://i.pravatar.cc/150?u=vikram' },
  { name: 'Ananya Iyer', rating: 4.8, trips: 1320, vehicle: 'Auto', plate: 'TN 07 KL 2345', photo: 'https://i.pravatar.cc/150?u=ananya' },
];

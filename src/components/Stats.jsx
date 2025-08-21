import { useMemo } from "react";
import { useCities } from "../contexts/CitiesContext";

function getDistanceKm(a, b) {
  if (!a || !b) return 0;
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return R * c;
}

function Stats() {
  const { cities } = useCities();

  const { numCities, numCountries, totalDistanceKm, firstTrip, lastTrip } =
    useMemo(() => {
      const numCities = cities.length;
      const numCountries = new Set(cities.map((c) => c.country)).size;
      const sortedByDate = [...cities].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
      const firstTrip = sortedByDate[0]?.date || null;
      const lastTrip = sortedByDate[sortedByDate.length - 1]?.date || null;

      let totalDistanceKm = 0;
      for (let i = 1; i < sortedByDate.length; i++) {
        const prev = sortedByDate[i - 1].position;
        const curr = sortedByDate[i].position;
        totalDistanceKm += getDistanceKm(
          { lat: Number(prev.lat), lng: Number(prev.lng) },
          { lat: Number(curr.lat), lng: Number(curr.lng) }
        );
      }

      return { numCities, numCountries, totalDistanceKm, firstTrip, lastTrip };
    }, [cities]);

  if (!cities.length) return null;

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString(undefined, { dateStyle: "medium" }) : "-";

  return (
    <div style={{ marginTop: "1.2rem", display: "grid", gap: "0.4rem" }}>
      <div style={{ opacity: 0.8 }}>Stats</div>
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <span>• Cities: {numCities}</span>
        <span>• Countries: {numCountries}</span>
        <span>
          • Distance: {Math.round(totalDistanceKm).toLocaleString()} km
        </span>
        <span>• First: {formatDate(firstTrip)}</span>
        <span>• Last: {formatDate(lastTrip)}</span>
      </div>
    </div>
  );
}

export default Stats;


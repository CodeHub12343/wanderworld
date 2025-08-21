import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Spinner from "./Spinner";
import styles from "./CityList.module.css";
import CityItem from "./CityItem";
import Message from "./Message";
import { useCities } from "../contexts/CitiesContext";

function CityList() {
  const { cities, isLoading } = useCities();
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState("date_desc");

  const filteredSorted = useMemo(() => {
    let list = cities;
    if (onlyFavorites) list = list.filter((c) => c.favorite);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.cityName.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    switch (sortBy) {
      case "name_asc":
        sorted.sort((a, b) => a.cityName.localeCompare(b.cityName));
        break;
      case "name_desc":
        sorted.sort((a, b) => b.cityName.localeCompare(a.cityName));
        break;
      case "date_asc":
        sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case "date_desc":
        sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      default:
        break;
    }
    return sorted;
  }, [cities, onlyFavorites, query, sortBy]);

  if (isLoading) return <Spinner />;

  if (!cities.length)
    return (
      <Message message="Add your first city by clicking on a city on the map" />
    );

  return (
    <>
      <div style={{ display: "flex", gap: "0.8rem", marginBottom: "0.8rem" }}>
        <input
          placeholder="Search city or country"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: "0.6rem 1rem", borderRadius: 6, border: "1px solid var(--color-dark--1)" }}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => setOnlyFavorites(e.target.checked)}
          />
          Favorites
        </label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: "0.6rem 1rem", borderRadius: 6 }}>
          <option value="date_desc">Newest</option>
          <option value="date_asc">Oldest</option>
          <option value="name_asc">Name A→Z</option>
          <option value="name_desc">Name Z→A</option>
        </select>
      </div>
      <ul className={styles.cityList}>
        <AnimatePresence initial={false}>
          {filteredSorted.map((city) => (
            <motion.div
              key={city.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <CityItem city={city} />
            </motion.div>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}

export default CityList;

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useCities } from "../contexts/CitiesContext";
import styles from "./CityItem.module.css";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));

function CityItem({ city }) {
  const { currentCity, deleteCity, toggleFavorite } = useCities();
  const { cityName, emoji, date, id, position, favorite } = city;

  function handleClick(e) {
    e.preventDefault();
    deleteCity(id);
  }

  return (
    <motion.li whileHover={{ y: -2 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Link
        className={`${styles.cityItem} ${
          id === currentCity.id ? styles["cityItem--active"] : ""
        }`}
        to={`${id}?lat=${position.lat}&lng=${position.lng}`}
      >
        <span className={styles.emoji}>{emoji}</span>
        <h3 className={styles.name}>{cityName}</h3>
        <time className={styles.date}>({formatDate(date)})</time>
        <button
          className={`${styles.favoriteBtn} ${favorite ? styles["favoriteBtn--active"] : ""}`}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(id);
          }}
          title={favorite ? "Unfavorite" : "Favorite"}
        >
          ★
        </button>
        <button className={styles.deleteBtn} onClick={handleClick}>
          &times;
        </button>
      </Link>
    </motion.li>
  );
}

export default CityItem;

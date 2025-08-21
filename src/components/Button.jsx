import styles from "./Button.module.css";
import { motion } from "framer-motion";

function Button({ children, onClick, type }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98, y: 0 }}
      onClick={onClick}
      className={`${styles.btn} ${styles[type]}`}
    >
      {children}
    </motion.button>
  );
}

export default Button;

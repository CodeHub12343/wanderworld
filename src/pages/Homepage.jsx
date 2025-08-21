import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import PageNav from "../components/PageNav";
import styles from "./Homepage.module.css";

export default function Homepage() {
  return (
    <main className={styles.homepage}>
      <PageNav />

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.h1 layoutId="headline" style={{ perspective: 800 }}>
          <motion.span
            initial={{ rotateX: -15 }}
            animate={{ rotateX: 0 }}
            transition={{ duration: 0.8 }}
          >
            You travel the world.
          </motion.span>
          <br />
          <motion.span
            initial={{ rotateX: -15 }}
            animate={{ rotateX: 0 }}
            transition={{ duration: 0.9, delay: 0.1 }}
          >
            WorldWise keeps track of your adventures.
          </motion.span>
        </motion.h1>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          A world map that tracks your footsteps into every city you can think of. Never forget your
          wonderful experiences, and show your friends how you have wandered the world.
        </motion.h2>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
          <Link to="/login" className="cta">
            Start tracking now
          </Link>
        </motion.div>
      </motion.section>
    </main>
  );
}

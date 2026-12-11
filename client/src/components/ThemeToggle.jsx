import useTheme from "../context/useTheme";
import { motion } from "framer-motion";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      whileHover={{ y: -4, scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-900 shadow-lg dark:border-slate-600 dark:bg-slate-800 dark:text-yellow-300"
    >
      {isDark ? "☀" : "☾"}
    </motion.button>
  );
};

export default ThemeToggle;

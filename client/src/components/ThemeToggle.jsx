import useTheme from "../context/useTheme";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isDark = theme === "dark";

  if (pathname === "/register") return null;

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      whileHover={{ y: -3, scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-xl text-slate-900 shadow-xl shadow-slate-900/15 backdrop-blur-xl transition hover:border-orange-200 hover:text-orange-600 sm:bottom-6 sm:right-6 dark:border-slate-700 dark:bg-slate-900/90 dark:text-amber-300 dark:hover:border-orange-700"
    >
      {isDark ? "☀" : "☾"}
    </motion.button>
  );
};

export default ThemeToggle;

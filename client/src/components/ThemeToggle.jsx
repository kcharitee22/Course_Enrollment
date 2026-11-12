import useTheme from "../context/useTheme";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-900 shadow-lg transition hover:-translate-y-0.5 dark:border-slate-600 dark:bg-slate-800 dark:text-yellow-300"
    >
      {isDark ? "☀" : "☾"}
    </button>
  );
};

export default ThemeToggle;

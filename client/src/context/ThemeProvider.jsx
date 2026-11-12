import { createElement, useEffect, useState } from "react";
import ThemeContext from "./theme-context";

const getInitialTheme = () => {
  try {
    return localStorage.getItem("class-enroll-theme") === "dark"
      ? "dark"
      : "light";
  } catch (error) {
    console.error("Unable to read saved theme:", error);
    return "light";
  }
};

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("class-enroll-theme", theme);
    } catch (error) {
      console.error("Unable to save theme preference:", error);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"));
  };

  return createElement(
    ThemeContext.Provider,
    { value: { theme, toggleTheme } },
    children,
  );
};

export default ThemeProvider;

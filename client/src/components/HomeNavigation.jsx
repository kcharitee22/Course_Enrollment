import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "./ui/Button";
import { useAuth } from "../context/useAuth";

const navigationItems = [
  { label: "About", path: "/about" },
  { label: "Courses", path: "/courses" },
  { label: "Features", path: "/features" },
  { label: "How it works", path: "/how-it-works" },
];

const HomeNavigation = () => {
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dashboardPath =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "student"
        ? "/student"
        : null;
  const dashboardLabel =
    user?.role === "admin" ? "Admin Dashboard" : "Student Dashboard";

  return (
    <motion.nav
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
      aria-label="Main navigation"
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 shadow-sm shadow-slate-900/5 backdrop-blur-2xl backdrop-saturate-150 dark:border-slate-700/70 dark:bg-slate-950/75 dark:shadow-black/20"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="text-xl font-bold tracking-tight sm:text-2xl">
          Class<span className="text-orange-500">Enroll</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navigationItems.map(({ label, path }) => (
            <Link
              key={path}
              to={path}
              className="text-sm font-medium text-slate-600 transition hover:text-orange-500 dark:text-slate-300"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          {dashboardPath ? (
            <Link
              to={dashboardPath}
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              {dashboardLabel}
            </Link>
          ) : !loading ? (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-700 transition hover:text-orange-600 dark:text-slate-200"
              >
                Login
              </Link>
              <Button to="/register" asChild variant="primary" size="md">
                Get Started
              </Button>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          {dashboardPath ? (
            <Link
              to={dashboardPath}
              className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-700 transition hover:text-orange-600 dark:text-slate-200"
            >
              Dashboard
            </Link>
          ) : !loading ? (
            <Link
              to="/login"
              className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-700 transition hover:text-orange-600 dark:text-slate-200"
            >
              Login
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-home-menu"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-home-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-100 bg-white/90 px-4 backdrop-blur-2xl sm:hidden dark:border-slate-800 dark:bg-slate-950/90"
          >
            <nav className="mx-auto grid max-w-7xl gap-1 py-3">
              {navigationItems.map(({ label, path }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-orange-50 hover:text-orange-700 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-orange-300"
                >
                  {label}
                </Link>
              ))}
              {dashboardPath ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  {dashboardLabel}
                </Link>
              ) : !loading ? (
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Get Started
                </Link>
              ) : null}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default HomeNavigation;

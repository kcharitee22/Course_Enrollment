import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/useAuth";
import api from "../api/axios";

const AdminLayout = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const pageContentRef = useRef(null);

  useEffect(() => {
    if (pageContentRef.current) {
      pageContentRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert(error.response?.data?.message || "Unable to log out.");
    }
  };

  const menuItems = [
    { name: "Home page", path: "/" },
    { name: "Overview", path: "/admin" },
    { name: "Course Management", path: "/admin/courses" },
    { name: "Module Management", path: "/admin/modules" },
    { name: "Lesson Management", path: "/admin/lessons" },
    { name: "Student Management", path: "/admin/students" },
    { name: "Enrollment Management", path: "/admin/enrollments" },
  ];
  const activePage =
    menuItems.find((item) => item.path === location.pathname)?.name ||
    "Administration";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-50 md:flex-row">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/80 px-4 shadow-sm shadow-slate-900/5 backdrop-blur-xl backdrop-saturate-150 dark:border-slate-700/60 dark:bg-slate-950/80 dark:shadow-black/20 md:hidden">
        <span className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
          Class<span className="text-orange-500">Enroll</span>
        </span>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-orange-300 hover:text-orange-600 transition-all dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-slate-800 bg-slate-950/95 px-4 py-3 shadow-xl backdrop-blur-2xl md:hidden"
          >
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? "bg-orange-500 text-white shadow-lg shadow-orange-950/30"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white transition"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Permanent sidebar */}
      <aside className="sticky top-0 hidden h-dvh min-h-0 w-64 shrink-0 flex-col overflow-y-auto bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 p-6 text-white shadow-2xl shadow-slate-950/10 md:flex">
        <div className="flex items-center gap-2 mb-10">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 text-lg font-black text-white shadow-lg shadow-orange-950/30">
            CE
          </span>
          <h1 className="text-2xl font-bold tracking-tight">
            Class<span className="text-orange-500">Enroll</span>
          </h1>
        </div>

        <p className="text-xs uppercase text-slate-400 mb-6 tracking-widest">
          Administration
        </p>

        <nav className="space-y-1 flex-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-950/30"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-800 pt-6">
          <p className="text-sm font-medium text-slate-300 mb-2">
            Signed in as {user?.name || "Administrator"}
          </p>

          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 rounded-xl text-left text-red-400 hover:bg-slate-800 transition-all"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* The page selected by the admin appears here */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="mb-8 flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-slate-200/60 pb-6 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
              ClassEnroll workspace
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Administration <span className="px-1 text-slate-300">/</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {activePage}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 text-sm font-bold text-white shadow-md shadow-orange-500/20">
              {(user?.name || "A").trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
          </div>
        </div>
        <div
          ref={pageContentRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, delay: 0.08, ease: "easeOut" }}
              className="min-h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

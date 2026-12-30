import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const AdminComingSoon = () => {
  const location = useLocation();

  const pageNames = {
    "/admin/modules": "Module Management",
    "/admin/lessons": "Lesson Management",
    "/admin/students": "Student Management",
    "/admin/enrollments": "Enrollment Management",
  };

  const pageName = pageNames[location.pathname];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-2xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-orange-600 mb-6 dark:bg-orange-900/20 dark:text-orange-400">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>

        <p className="text-sm font-semibold uppercase tracking-wider text-orange-500 mb-2 dark:text-orange-400">
          Administration
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-4 dark:text-slate-100">
          {pageName}
        </h1>

        <p className="text-slate-500 mb-6 dark:text-slate-400">
          This section is currently under development. We're building it out
          with great care to ensure the best experience.
        </p>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:shadow-orange-500/30"
          >
            Back to Dashboard
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminComingSoon;

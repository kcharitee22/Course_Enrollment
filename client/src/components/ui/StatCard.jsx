import { motion } from "framer-motion";

const StatCard = ({ title, value, label, icon, variant = "default" }) => {
  const colorVariants = {
    default: "bg-white border-slate-200 text-slate-900 shadow-sm",
    primary: "bg-white border-orange-200 text-orange-700 shadow-orange-500/10",
    success: "bg-white border-emerald-200 text-emerald-700 shadow-emerald-500/10",
    danger: "bg-white border-red-200 text-red-700 shadow-red-500/10",
    info: "bg-white border-blue-200 text-blue-700 shadow-blue-500/10",
    warning: "bg-white border-amber-200 text-amber-700 shadow-amber-500/10",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
      className={`rounded-2xl border p-5 ${colorVariants[variant]} transition-all duration-300 ease-out hover:border-orange-400/50`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-3xl font-bold">{value}</p>
          {label && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{label}</p>}
        </div>
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
export { StatCard };

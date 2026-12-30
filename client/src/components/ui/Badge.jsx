const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    danger: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    primary: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
    active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    withdrawn: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    draft: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    published: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    archived: "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400",
  };

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
export { Badge };

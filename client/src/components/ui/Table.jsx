import { motion } from "framer-motion";

const Table = ({ children, className = "" }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08 }}
      className={`overflow-x-auto ${className}`}
    >
      <table className="w-full text-left border-separate border-spacing-0">
        {children}
      </table>
    </motion.div>
  );
};

const TableHeader = ({ children }) => (
  <thead>
    <tr className="border-b border-slate-200/60 bg-slate-50/80 text-sm uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
      {children}
    </tr>
  </thead>
);

const TableBody = ({ children }) => <tbody>{children}</tbody>;

const TableRow = ({ children, className = "" }) => (
  <motion.tr
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.2, delay: 0.08 }}
    whileHover={{ bg: "slate-50/50" }}
    className={`border-b border-slate-100 transition-colors duration-200 dark:border-slate-700/60 ${className}`}
  >
    {children}
  </motion.tr>
);

const TableCell = ({ children, className = "" }) => (
  <td className={`py-4 pr-4 text-slate-600 dark:text-slate-400 ${className}`}>
    {children}
  </td>
);

export { Table, TableHeader, TableBody, TableRow, TableCell };

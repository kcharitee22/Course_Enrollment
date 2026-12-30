import { motion } from "framer-motion";

const Card = ({
  children,
  className = "",
  hover = true,
  padding = "p-6",
  border = "border-slate-200",
  ...props
}) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      whileTap={{ scale: 0.98 }}
      className={`rounded-2xl border ${border} bg-white shadow-sm transition-all duration-300 ease-out ${padding} ${hover ? "hover:shadow-xl hover:border-orange-300/60" : ""} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
export { Card };

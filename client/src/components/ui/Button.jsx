import { motion } from "framer-motion";

const Button = ({
  children,
  className = "",
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = false,
  asChild = false,
  ...props
}) => {
  const Component = asChild ? motion.span : motion.button;

  const variants = {
    primary: "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 hover:shadow-orange-500/30 active:scale-95",
    secondary:
      "bg-slate-100 text-slate-900 border border-slate-200 hover:bg-slate-200 hover:border-slate-300 active:scale-95",
    outline:
      "border border-slate-200 text-slate-700 bg-white hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 active:scale-95",
    ghost:
      "text-slate-600 hover:text-orange-600 hover:bg-orange-50/50 active:scale-95",
    danger:
      "bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-600 hover:shadow-red-500/30 active:scale-95",
    success:
      "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 hover:shadow-emerald-500/30 active:scale-95",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-sm font-semibold",
    lg: "px-6 py-3.5 text-base font-semibold",
  };

  return (
    <Component
      type="button"
      disabled={disabled || loading}
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.96 } : undefined}
      className={`rounded-xl ${variants[variant]} ${sizes[size]} transition-all duration-200 ease-out flex items-center justify-center gap-2 whitespace-nowrap ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {loading && (
        <motion.span
          className="flex items-center gap-1.5 animate-spin"
          style={{ display: "inline-block" }}
        >
          <svg
            className="w-4 h-4 border-2 border-current border-r-transparent rounded-full"
            viewBox="0 0 24 24"
            aria-hidden="true"
          />
        </motion.span>
      )}
      {children}
    </Component>
  );
};

export default Button;
export { Button };

import { motion } from "framer-motion";

const Skeleton = ({
  className = "",
  height = "1rem",
  width = "100%",
  rounded = "rounded-lg",
  ...props
}) => {
  return (
    <motion.div
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{
        duration: 1.5,
        delay: 0.08,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`animate-pulse bg-slate-200 ${rounded} ${className} h-[${height}] w-[${width}] dark:bg-slate-800`}
      {...props}
    />
  );
};

const SkeletonText = ({ lines = 3, className = "" }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="0.875rem"
          width={i === lines - 1 ? "60%" : "100%"}
          className={className}
        />
      ))}
    </div>
  );
};

export { Skeleton, SkeletonText };

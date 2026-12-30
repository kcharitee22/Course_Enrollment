import { motion } from "framer-motion";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

const Modal = ({
  isOpen,
  onClose,
  children,
  title,
  className = "",
  fullScreen = false,
  wide = false,
  titleIcon,
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex ${
        fullScreen
          ? "items-stretch px-2 pt-2"
          : wide
            ? "items-center justify-center p-6 sm:p-8 lg:p-10"
            : "items-center justify-center p-4"
      }`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, delay: 0.08 }}
        className={`absolute inset-0 ${
          wide ? "bg-slate-950/75 backdrop-blur-md" : "bg-black/60 backdrop-blur-sm"
        }`}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.25, delay: 0.08, ease: "easeOut" }}
        className={`relative w-full overflow-y-auto overscroll-contain shadow-2xl shadow-slate-900/20 ${
          fullScreen
            ? "flex h-full max-h-none max-w-none flex-col overflow-hidden rounded-xl bg-white dark:bg-slate-900"
            : wide
              ? "flex h-[calc(100dvh-4rem)] max-h-none w-[92vw] max-w-[80rem] flex-col overflow-hidden rounded-2xl border border-blue-900/80 bg-slate-950 text-slate-100 shadow-black/50 max-md:h-auto max-md:max-h-[calc(100dvh-2rem)] max-md:overflow-y-auto"
              : "max-h-[calc(100dvh-2rem)] max-w-md rounded-2xl bg-white dark:bg-slate-900"
        } ${className}`}
      >
        {title && (
          <div
            className={`flex items-center justify-between border-b border-slate-100 dark:border-slate-700 ${
              wide
                ? "course-editor-header border-slate-700 px-5 py-5 sm:px-8"
                : "px-6 py-4"
            }`}
          >
            <div className="flex items-center gap-4">
              {titleIcon}
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h3>
            </div>
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 transition ${
                wide
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-400 hover:text-red-500"
              }`}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>
        )}
        <div
          className={`${
            fullScreen
              ? "min-h-0 flex-1 overflow-y-auto px-3 pt-3 pb-0 sm:px-5 sm:pt-4"
              : wide
                ? "min-h-0 flex-1 overflow-hidden px-5 pt-4 pb-5 sm:px-8 sm:pt-5 sm:pb-6 max-md:flex-initial max-md:overflow-visible"
                : "px-6 py-5"
          }`}
        >
          {children}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
};

export default Modal;
export { Modal };

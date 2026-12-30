const Textarea = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error = false,
  className = "",
  rows = 4,
  helperText,
  ...props
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label}{required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={rows}
        className={`w-full rounded-xl border px-4 py-3 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border-slate-300 dark:border-slate-600 resize-none ${
          error ? "border-red-500 focus:border-red-500 focus:ring-red-100/50" : ""
        } ${className}`}
        {...props}
      />
      {helperText && error === false && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      )}
      {error && helperText && (
        <p className="text-xs text-red-600">{helperText}</p>
      )}
    </div>
  );
};

export default Textarea;
export { Textarea };

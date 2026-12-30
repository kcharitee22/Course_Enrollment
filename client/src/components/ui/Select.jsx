const Select = ({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
  disabled = false,
  error = false,
  className = "",
  placeholder = "Select an option",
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
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`w-full rounded-xl border px-4 py-3 outline-none transition-all duration-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600 ${
          error ? "border-red-500 focus:border-red-500 focus:ring-red-100/50" : ""
        } ${className}`}
        {...props}
      >
        {!value && <option value="" disabled>{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
      {helperText && error === false && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      )}
      {error && helperText && (
        <p className="text-xs text-red-600">{helperText}</p>
      )}
    </div>
  );
};

export default Select;
export { Select };

const PageHeader = ({ title, subtitle, breadcrumb, actions }) => {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          {breadcrumb && (
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
              {breadcrumb}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-3 w-full sm:w-auto sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;

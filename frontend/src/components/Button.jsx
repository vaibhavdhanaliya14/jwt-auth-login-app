import { Link } from 'react-router-dom';

/**
 * Primary actions — supports optional `to` for React Router links (avoid nested <a><button>).
 */
export default function Button({
  children,
  to,
  type = 'button',
  variant = 'primary',
  loading = false,
  className = '',
  disabled,
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold tracking-tight transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    primary:
      'bg-indigo-600 text-white shadow-md hover:bg-indigo-500 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400',
    ghost:
      'bg-white/60 text-slate-800 ring-1 ring-slate-200 hover:bg-white dark:bg-slate-800/80 dark:text-slate-100 dark:ring-slate-600 dark:hover:bg-slate-700',
    danger:
      'bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-600',
  };

  const combined = `${base} ${variants[variant] ?? variants.primary} ${className}`;
  const busy = loading || disabled;

  if (to) {
    return (
      <Link to={to} className={`${combined} ${busy ? 'pointer-events-none opacity-50' : ''}`} {...rest}>
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={busy}
      className={combined}
      {...rest}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

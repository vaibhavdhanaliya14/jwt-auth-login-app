/** Centered floating card wrapper for authentication screens */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-md px-4">
      <div className="glass relative overflow-hidden rounded-3xl p-8 shadow-soft-lg ring-1 ring-slate-200/80 dark:ring-slate-700/80">
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-400/10" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-sky-500/15 blur-2xl dark:bg-sky-400/10" />
        <div className="relative">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 border-t border-slate-200/80 pt-6 dark:border-slate-700/80">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

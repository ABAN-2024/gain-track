export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-3 text-slate-500">
      <div
        className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-600"
        role="status"
        aria-label={label}
      />
      <p className="text-sm">{label}</p>
    </div>
  );
}

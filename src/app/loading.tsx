export default function Loading() {
  return (
    <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4 text-signal-cyan">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-signal-cyan/20 border-t-signal-cyan"></div>
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-foreground-muted">
        Loading latest AI news...
      </p>
    </div>
  )
}

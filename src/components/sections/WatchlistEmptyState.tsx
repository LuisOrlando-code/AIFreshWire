export function WatchlistEmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-md border border-dashed border-border-subtle bg-background/35 px-3 py-4 text-xs leading-5 text-foreground-muted">
      {label}
    </div>
  )
}

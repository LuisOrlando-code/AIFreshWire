import { Activity, Shield } from 'lucide-react';

export function ScoreBadge({ type, score, className = '' }: { type: 'signal' | 'confidence', score: number, className?: string }) {
  const isSignal = type === 'signal';
  
  // Format score based on context: Signal is usually 0-100, Confidence is usually 0-100 (or sometimes decimals depending on schema, we'll format as whole number)
  const displayScore = Math.round(score);
  
  let colorClass = '';
  
  if (isSignal) {
    if (displayScore >= 80) colorClass = 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
    else if (displayScore >= 50) colorClass = 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
    else colorClass = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
  } else {
    if (displayScore >= 90) colorClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
    else if (displayScore >= 70) colorClass = 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
    else colorClass = 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300';
  }

  const Icon = isSignal ? Activity : Shield;
  const label = isSignal ? 'Signal' : 'Source Confidence';

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${colorClass} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">{label}</span> {displayScore}
      {isSignal ? '' : '%'}
    </div>
  );
}

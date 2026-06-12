import { VerificationStatus } from '@/lib/types/ai-news';
import { getVerificationStatusLabel } from '@/lib/signal/sourceEvidence';
import { Shield, ShieldAlert, ShieldCheck, Clock, Users, Activity } from 'lucide-react';

export function VerificationBadge({ status, className = '' }: { status?: VerificationStatus, className?: string }) {
  const label = getVerificationStatusLabel(status);

  if (!status) return null;

  let colorClass = 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  let Icon = Shield;

  switch (status) {
    case 'verified':
      colorClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
      Icon = ShieldCheck;
      break;
    case 'corroborated':
      colorClass = 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
      Icon = ShieldCheck;
      break;
    case 'single-source':
      colorClass = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
      Icon = Shield;
      break;
    case 'community-signal':
      colorClass = 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
      Icon = Users;
      break;
    case 'developing':
      colorClass = 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
      Icon = Activity;
      break;
    case 'low-confidence':
      colorClass = 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300';
      Icon = ShieldAlert;
      break;
    case 'stale':
      colorClass = 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300';
      Icon = Clock;
      break;
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${colorClass} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}

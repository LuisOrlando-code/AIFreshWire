import { formatDistanceToNow } from 'date-fns';
import { CheckCircle2, Database, ExternalLink, Info, Link as LinkIcon } from 'lucide-react';

import { AiNewsArticle } from '@/lib/types/ai-news';
import { formatUtcDateTime } from '@/lib/time/display';

import { ScoreBadge } from './ScoreBadge';
import { VerificationBadge } from './VerificationBadge';

export function SourceEvidencePanel({ article, compact = false }: { article: AiNewsArticle; compact?: boolean }) {
  const sourceUrl = article.sourceUrl || article.url;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
        <VerificationBadge status={article.verificationStatus} />
        <div className="flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5" />
          <span className="font-medium">{article.sourceName}</span>
        </div>
        {article.publishedAt && (
          <span className="hidden sm:inline">
            / Source published {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 dark:border-gray-800 sm:flex-row sm:items-start">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white">Source Evidence</h3>
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={article.verificationStatus} />
            {article.isOfficialSource && (
              <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                <CheckCircle2 className="h-3 w-3" /> Official Source
              </span>
            )}
            {article.isCorroborated && (
              <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                Multiple Sources ({article.sourceCount})
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <ScoreBadge type="signal" score={article.signalScore} />
          <ScoreBadge type="confidence" score={article.confidenceScore} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">Primary Source</div>
            <div className="font-medium text-gray-900 dark:text-white">{article.sourceName}</div>
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-rose-600 hover:underline dark:text-rose-500"
              >
                <LinkIcon className="h-3 w-3" />
                {article.sourceDomain || new URL(sourceUrl).hostname}
                <ExternalLink className="ml-0.5 h-3 w-3" />
              </a>
            )}
          </div>

          <div>
            <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">Source Type</div>
            <div className="capitalize text-gray-900 dark:text-gray-300">{article.sourceType}</div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">Source Published</div>
            <div className="text-gray-900 dark:text-gray-300">{formatUtcDateTime(article.publishedAt)}</div>
          </div>

          <div>
            <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">AIFreshWire Pipeline</div>
            <div className="text-gray-700 dark:text-gray-400">
              <div>
                Ingested:{' '}
                {article.fetchedAt
                  ? `${formatDistanceToNow(new Date(article.fetchedAt), { addSuffix: true })} / ${formatUtcDateTime(article.fetchedAt)}`
                  : 'N/A'}
              </div>
              <div>
                Last checked:{' '}
                {article.lastCheckedAt
                  ? `${formatDistanceToNow(new Date(article.lastCheckedAt), { addSuffix: true })} / ${formatUtcDateTime(article.lastCheckedAt)}`
                  : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {article.confidenceScore < 75 && (
        <div className="mt-2 flex items-start gap-2 rounded-lg bg-orange-50 p-3 text-sm text-orange-800 dark:bg-orange-900/20 dark:text-orange-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Low Confidence Warning:</strong> This story lacks strong corroboration from primary or official sources. Treat details as developing or speculative.
          </p>
        </div>
      )}
    </div>
  );
}

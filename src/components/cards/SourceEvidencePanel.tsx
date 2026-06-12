import { AiNewsArticle } from '@/lib/types/ai-news';
import { VerificationBadge } from './VerificationBadge';
import { ScoreBadge } from './ScoreBadge';
import { ExternalLink, Database, Link as LinkIcon, CheckCircle2, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function SourceEvidencePanel({ article, compact = false }: { article: AiNewsArticle, compact?: boolean }) {
  const sourceUrl = article.sourceUrl || article.url;
  
  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
        <VerificationBadge status={article.verificationStatus} />
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5" />
          <span className="font-medium">{article.sourceName}</span>
        </div>
        {article.publishedAt && (
          <span className="hidden sm:inline">
            • Published {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-2">Source Evidence</h3>
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={article.verificationStatus} />
            {article.isOfficialSource && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                <CheckCircle2 className="w-3 h-3" /> Official Source
              </span>
            )}
            {article.isCorroborated && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="space-y-3">
          <div>
            <div className="text-gray-500 dark:text-gray-400 text-xs mb-1">Primary Source</div>
            <div className="font-medium text-gray-900 dark:text-white">{article.sourceName}</div>
            {sourceUrl && (
              <a 
                href={sourceUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1 text-rose-600 dark:text-rose-500 hover:underline"
              >
                <LinkIcon className="w-3 h-3" />
                {article.sourceDomain || new URL(sourceUrl).hostname}
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            )}
          </div>

          <div>
            <div className="text-gray-500 dark:text-gray-400 text-xs mb-1">Source Type</div>
            <div className="capitalize text-gray-900 dark:text-gray-300">{article.sourceType}</div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-gray-500 dark:text-gray-400 text-xs mb-1">Published Time</div>
            <div className="text-gray-900 dark:text-gray-300">
              {article.publishedAt ? new Date(article.publishedAt).toLocaleString() : 'Unknown'}
            </div>
          </div>

          <div>
            <div className="text-gray-500 dark:text-gray-400 text-xs mb-1">Engine Timestamps</div>
            <div className="text-gray-700 dark:text-gray-400">
              <div>Fetched: {article.fetchedAt ? formatDistanceToNow(new Date(article.fetchedAt), { addSuffix: true }) : 'N/A'}</div>
              <div>Last Checked: {article.lastCheckedAt ? formatDistanceToNow(new Date(article.lastCheckedAt), { addSuffix: true }) : 'N/A'}</div>
            </div>
          </div>
        </div>
      </div>

      {article.confidenceScore < 75 && (
        <div className="mt-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg flex items-start gap-2 text-sm text-orange-800 dark:text-orange-300">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <p>
            <strong>Low Confidence Warning:</strong> This story lacks strong corroboration from primary or official sources. Treat details as developing or speculative.
          </p>
        </div>
      )}
    </div>
  );
}

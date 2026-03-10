import { useState } from 'react';
import { ExternalLink, ChevronDown, ChevronUp, AlertTriangle, TrendingUp, AlertCircle, Info, X, Info as InfoIcon, Heart } from 'lucide-react';

interface ScoreBreakdown {
  timeliness_0_100: number;
  alignment_0_100: number;
  source_quality_0_100: number;
  acceleration_0_100: number;
  downstream_consequence_0_100: number;
}

interface StoryCardProps {
  id: string;
  rank: number;
  headline: string;
  url: string;
  sourceName: string;
  primaryLabel: 'Risk' | 'Opportunity' | 'Both';
  relevanceScore: number;
  publishedAt?: string;
  contentType?: string;
  summary?: string;
  keyInsights?: string[];
  scoreBreakdown?: ScoreBreakdown;
  justification?: string;
  nextSteps?: string[];
  divergenceFlag?: boolean;
  divergenceNote?: string;
  totalStories?: number;
  scanTimestamp?: string;
  isFavorited?: boolean;
  onToggleFavorite?: (id: string) => void;
}

export default function StoryCard({
  id,
  rank,
  headline,
  url,
  sourceName,
  primaryLabel,
  relevanceScore,
  publishedAt,
  contentType,
  summary,
  keyInsights,
  scoreBreakdown,
  justification,
  nextSteps,
  divergenceFlag,
  divergenceNote,
  totalStories,
  scanTimestamp,
  isFavorited = false,
  onToggleFavorite,
}: StoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [expandedDefinitions, setExpandedDefinitions] = useState<Record<string, boolean>>({});

  const getLabelColor = (label: string) => {
    switch (label) {
      case 'Risk':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'Opportunity':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'Both':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'bg-green-500 text-white';
    if (score >= 70) return 'bg-blue-500 text-white';
    if (score >= 50) return 'bg-yellow-500 text-white';
    return 'bg-gray-400 text-white';
  };

  const getRelevanceScoreColor = (score: number) => {
    // Interpolate between red (0) and green (100)
    const red = Math.round(255 * (1 - score / 100));
    const green = Math.round(255 * (score / 100));
    return `rgb(${red}, ${green}, 0)`;
  };

  const scoreDefinitions = {
    timeliness_0_100: 'Recency/urgency score (how new + how quickly it\'s evolving).',
    alignment_0_100: 'Fit-to-profile score (how closely it matches the company\'s stated interests, industry, customers, or tracked entities).',
    source_quality_0_100: 'Credibility/authority score for the publisher (track record, editorial standards, primary vs secondary reporting).',
    acceleration_0_100: 'Momentum score (whether the topic is heating up—more frequent mentions, faster developments, follow-on coverage).',
    downstream_consequence_0_100: 'Impact magnitude score (how large the second-order effects could be on the company\'s market, cost structure, regulation, competition, or customers).',
  };

  const getLabelIcon = (label: string) => {
    switch (label) {
      case 'Risk':
        return <AlertTriangle className="w-4 h-4" />;
      case 'Opportunity':
        return <TrendingUp className="w-4 h-4" />;
      case 'Both':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white border-2 border-gray-200 hover:border-blue-400 transition-all">
      <div
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded flex-shrink-0">
                  #{rank}
                </span>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {sourceName}
                </a>
              </div>
              {onToggleFavorite && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(id);
                  }}
                  className={`p-2 rounded-full transition-all hover:scale-110 ${
                    isFavorited
                      ? 'text-red-500 hover:text-red-600 bg-red-50'
                      : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                  }`}
                  title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>

            <div className="flex items-start gap-2 mb-3">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors flex items-center gap-2 group flex-1"
              >
                <span className="line-clamp-2">{headline}</span>
                <ExternalLink className="w-5 h-5 flex-shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />
              </a>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(true);
                }}
                className="p-2 hover:bg-blue-50 rounded-full transition-colors flex-shrink-0"
                title="View full story details"
              >
                <InfoIcon className="w-6 h-6 text-blue-600" />
              </button>
            </div>

            <div className="flex items-center gap-3 flex-wrap mb-3">
              {scanTimestamp && (
                <span className="text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold shadow-sm">
                  Scanned: {new Date(scanTimestamp).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              )}

              {publishedAt && (
                <span className="text-sm text-gray-600 font-medium">
                  Published: {new Date(publishedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              )}

              {contentType && (
                <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 font-medium">
                  {contentType}
                </span>
              )}

              {divergenceFlag && (
                <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-800 font-semibold">
                  Divergent
                </span>
              )}
            </div>

            {totalStories && (
              <p className="text-xs text-gray-500 font-medium">Story #{rank} of {totalStories}</p>
            )}
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex flex-col items-center gap-1">
              <div
                className="text-3xl font-bold px-4 py-2 rounded-lg shadow-md text-white"
                style={{ backgroundColor: getRelevanceScoreColor(relevanceScore) }}
                title={`Relevance Score: ${relevanceScore}/100`}
              >
                {relevanceScore}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowScoreModal(true);
                }}
                className="p-1.5 hover:bg-blue-50 rounded-full transition-colors"
                title="View relevance score details"
              >
                <Info className="w-5 h-5 text-blue-600" />
              </button>
            </div>

            <button
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-200 p-6 bg-gray-50 space-y-6">
          {summary && (
            <div>
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">Summary</h3>
              <p className="text-gray-800 leading-relaxed">{summary}</p>
            </div>
          )}

          {keyInsights && keyInsights.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">Key Insights</h3>
              <ul className="space-y-2">
                {keyInsights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-1">•</span>
                    <span className="text-gray-800">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {justification && (
            <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r">
              <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wide mb-1">Why This Matters</h3>
              <p className="text-sm text-blue-800 italic">{justification}</p>
            </div>
          )}

          {scoreBreakdown && (
            <div>
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Score Breakdown</h3>
              <div className="space-y-2">
                {Object.entries(scoreBreakdown).map(([key, value]) => {
                  const label = key
                    .replace(/_0_100$/, '')
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');

                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-sm text-gray-700 w-40">{label}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getScoreColor(value)}`}
                          style={{ width: `${value}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-900 w-12 text-right">{value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {nextSteps && nextSteps.length > 0 && (
            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r">
              <h3 className="text-xs font-bold text-green-900 uppercase tracking-wide mb-2">Suggested Actions</h3>
              <ul className="space-y-1">
                {nextSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-green-700 font-bold mt-0.5">→</span>
                    <span className="text-sm text-green-800">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {divergenceFlag && divergenceNote && (
            <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded-r">
              <h3 className="text-xs font-bold text-purple-900 uppercase tracking-wide mb-1">Divergence Note</h3>
              <p className="text-sm text-purple-800">{divergenceNote}</p>
            </div>
          )}
        </div>
      )}

      {showScoreModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowScoreModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Relevance Score Details</h2>
                <div className="flex items-center gap-3 mt-2">
                  <div
                    className="text-3xl font-bold px-4 py-2 rounded-lg shadow-sm text-white"
                    style={{ backgroundColor: getRelevanceScoreColor(relevanceScore) }}
                  >
                    {relevanceScore}
                  </div>
                  <span className="text-sm text-gray-600">out of 100</span>
                </div>
              </div>
              <button
                onClick={() => setShowScoreModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {scanTimestamp && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Scan Date</h3>
                  <div className="p-4 bg-gray-50 border-l-4 border-gray-300 rounded-r">
                    <p className="text-gray-800 font-medium">
                      {new Date(scanTimestamp).toLocaleString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true
                      })}
                    </p>
                  </div>
                </div>
              )}

              {justification && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Justification</h3>
                  <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r">
                    <p className="text-gray-800 leading-relaxed">{justification}</p>
                  </div>
                </div>
              )}

              {scoreBreakdown && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Score Breakdown</h3>
                  <div className="space-y-4">
                    {Object.entries(scoreBreakdown).map(([key, value]) => {
                      const label = key
                        .replace(/_0_100$/, '')
                        .split('_')
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                        .join(' ');

                      const definition = scoreDefinitions[key as keyof typeof scoreDefinitions];
                      const isDefExpanded = expandedDefinitions[key] || false;

                      return (
                        <div key={key} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-900">{label}</span>
                              <button
                                onClick={() => setExpandedDefinitions(prev => ({
                                  ...prev,
                                  [key]: !prev[key]
                                }))}
                                className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                                title="Show definition"
                              >
                                <Info className="w-4 h-4 text-blue-600" />
                              </button>
                            </div>
                            <span
                              className="text-lg font-bold text-white px-3 py-1 rounded-lg shadow-sm"
                              style={{ backgroundColor: getRelevanceScoreColor(value) }}
                            >
                              {value}
                            </span>
                          </div>

                          <div className="bg-gray-200 rounded-full h-3 mb-2">
                            <div
                              className="h-3 rounded-full transition-all"
                              style={{
                                width: `${value}%`,
                                backgroundColor: getRelevanceScoreColor(value)
                              }}
                            />
                          </div>

                          {isDefExpanded && definition && (
                            <div className="mt-3 p-3 bg-white border border-blue-200 rounded text-sm text-gray-700 leading-relaxed">
                              {definition}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

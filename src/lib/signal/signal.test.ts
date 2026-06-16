import { describe, it, expect } from 'vitest';
import { calculateSignalScore, calculateConfidenceScore, calculateBreakingNewsScore } from './scoreArticle';
import { getSourceReliability } from './sourceReliability';

function hoursAgo(n) {
  return new Date(Date.now() - n * 60 * 60 * 1000).toISOString();
}

describe('getSourceReliability', () => {
  it('returns highest tier for official sourceType', () => {
    const result = getSourceReliability('Unknown Blog', 'official', 'fallback');
    expect(result.tier).toBe('highest');
    expect(result.baseScore).toBe(100);
    expect(result.isOfficial).toBe(true);
  });
  it('returns highest tier for Anthropic', () => {
    const result = getSourceReliability('Anthropic Blog', 'community', 'fallback');
    expect(result.tier).toBe('highest');
  });
  it('returns strong tier for TechCrunch', () => {
    const result = getSourceReliability('TechCrunch', 'newsroom', 'fallback');
    expect(result.tier).toBe('strong');
    expect(result.baseScore).toBe(75);
  });
  it('returns medium tier for Hacker News', () => {
    const result = getSourceReliability('Hacker News', 'community', 'hackernews');
    expect(result.tier).toBe('medium');
  });
  it('returns low tier for unknown source', () => {
    const result = getSourceReliability('random.io', 'unknown', 'fallback');
    expect(result.tier).toBe('low');
  });
});

describe('calculateSignalScore', () => {
  it('gives high score to recent official model release', () => {
    const score = calculateSignalScore({ title: 'OpenAI launches GPT-5', publishedAt: new Date(Date.now() - 0.5*3600000).toISOString(), sourceName: 'OpenAI Blog', sourceType: 'official', rawProvider: 'fallback', company: 'OpenAI', modelName: 'GPT-5', category: 'models', aiRelevanceScore: 95, sourceCount: 3 });
    expect(score).toBeGreaterThanOrEqual(80);
  });
  it('gives low score to old community post with low AI relevance', () => {
    const score = calculateSignalScore({ title: 'Tips', publishedAt: new Date(Date.now() - 30*3600000).toISOString(), sourceName: 'random.io', sourceType: 'community', rawProvider: 'fallback', aiRelevanceScore: 30, sourceCount: 1 });
    expect(score).toBeLessThan(30);
  });
  it('score clamped 0-100', () => {
    const h = calculateSignalScore({ publishedAt: new Date().toISOString(), sourceName: 'OpenAI', sourceType: 'official', rawProvider: 'fallback', aiRelevanceScore: 100, sourceCount: 20, modelName: 'GPT-6', company: 'OpenAI', category: 'models' });
    const l = calculateSignalScore({ publishedAt: new Date(Date.now()-200*3600000).toISOString(), sourceName: 'x', sourceType: 'community', rawProvider: 'fallback', aiRelevanceScore: 0 });
    expect(h).toBeLessThanOrEqual(100);
    expect(l).toBeGreaterThanOrEqual(0);
  });
});

describe('calculateConfidenceScore', () => {
  it('high confidence for multi-source official article', () => {
    const score = calculateConfidenceScore({ sourceName: 'Anthropic', sourceType: 'official', rawProvider: 'fallback', isPrimarySource: true, sourceCount: 5, aiRelevanceScore: 90, title: 'Anthropic releases Claude 4 with extended context and tool use support for enterprise customers worldwide', summary: 'Claude 4.', company: 'Anthropic', modelName: 'Claude 4', publishedAt: new Date(Date.now()-3600000).toISOString() });
    expect(score).toBeGreaterThanOrEqual(75);
  });
  it('low confidence for unverified community source', () => {
    const score = calculateConfidenceScore({ sourceName: 'forum.net', sourceType: 'community', rawProvider: 'fallback', sourceCount: 1, aiRelevanceScore: 30, publishedAt: new Date(Date.now()-10*3600000).toISOString() });
    expect(score).toBeLessThan(40);
  });
  it('stale penalty for articles older than 72h', () => {
    const base = { sourceName: 'TechCrunch', sourceType: 'newsroom', rawProvider: 'fallback', aiRelevanceScore: 75, company: 'Google' };
    const fresh = calculateConfidenceScore({ ...base, publishedAt: new Date(Date.now()-5*3600000).toISOString() });
    const stale = calculateConfidenceScore({ ...base, publishedAt: new Date(Date.now()-80*3600000).toISOString() });
    expect(fresh).toBeGreaterThan(stale);
  });
});

describe('calculateBreakingNewsScore', () => {
  it('high breaking score for recent official launch', () => {
    const score = calculateBreakingNewsScore({ title: 'DeepMind unveils Gemini Ultra 2 multimodal frontier model benchmark', publishedAt: new Date(Date.now()-0.3*3600000).toISOString(), sourceName: 'DeepMind Blog', sourceType: 'official', rawProvider: 'fallback', isOfficialSource: true, company: 'Google', modelName: 'Gemini Ultra 2', category: 'models', aiRelevanceScore: 97, sourceCount: 2 });
    expect(score).toBeGreaterThanOrEqual(70);
  });
  it('penalises speculative articles', () => {
    const base = { title: 'Rumored GPT-5', publishedAt: new Date(Date.now()-2*3600000).toISOString(), sourceName: 'TechCrunch', sourceType: 'newsroom', rawProvider: 'fallback', aiRelevanceScore: 80 };
    const confirmed = calculateBreakingNewsScore({ ...base, isSpeculative: false });
    const speculative = calculateBreakingNewsScore({ ...base, isSpeculative: true });
    expect(confirmed).toBeGreaterThan(speculative);
  });
  it('score clamped 0-100', () => {
    const score = calculateBreakingNewsScore({ publishedAt: new Date().toISOString(), sourceName: 'OpenAI', sourceType: 'official', rawProvider: 'fallback', aiRelevanceScore: 100, sourceCount: 99, modelName: 'GPT-10', company: 'OpenAI', category: 'models' });
    expect(score).toBeLessThanOrEqual(100);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});

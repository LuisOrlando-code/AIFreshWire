import { AiNewsArticle } from '../types/ai-news';
import { normalizeEntityName } from './aiRelevance';

/**
 * Assigns explicit entity roles based on the detected entities,
 * source domain, and category of the article.
 */
export function assignEntityRoles(
  article: Partial<AiNewsArticle>,
  detectedEntities: { name: string; type: string; confidence: number }[]
) {
  const roles = {
    primaryEntity: undefined as string | undefined,
    sourceEntity: undefined as string | undefined,
    modelOwner: undefined as string | undefined,
    infrastructureProvider: undefined as string | undefined,
    mentionedEntities: [] as string[],
    relatedCompanies: [] as string[],
    relatedModels: [] as string[],
  };

  // Determine Source Entity from the source name/domain
  const sourceName = (article.sourceName || '').toLowerCase();
  const knownCompanies = ['openai', 'anthropic', 'google', 'meta', 'microsoft', 'nvidia', 'apple', 'amazon'];
  
  for (const company of knownCompanies) {
    if (sourceName.includes(company)) {
      roles.sourceEntity = normalizeEntityName(company);
      break;
    }
  }

  // Map detected entities
  for (const entity of detectedEntities) {
    const name = normalizeEntityName(entity.name);
    
    if (entity.type === 'company') {
      if (!roles.relatedCompanies.includes(name)) roles.relatedCompanies.push(name);
      if (!roles.mentionedEntities.includes(name)) roles.mentionedEntities.push(name);
      
      // If it's a model release, the first company might be the model owner
      if (article.signalType === 'model_release' && !roles.modelOwner) {
        roles.modelOwner = name;
      }
      
      // If it's an infrastructure piece, the first company might be the infra provider
      if (((article.signalType as any) === 'infrastructure' || (article.signalType as any) === 'chips') && !roles.infrastructureProvider) {
        roles.infrastructureProvider = name;
      }
    }

    if (entity.type === 'model') {
      if (!roles.relatedModels.includes(name)) roles.relatedModels.push(name);
      if (!roles.mentionedEntities.includes(name)) roles.mentionedEntities.push(name);
    }
  }

  // Determine Primary Entity
  if (article.signalType === 'model_release' || article.signalType === 'benchmark') {
    roles.primaryEntity = roles.relatedModels[0] || roles.relatedCompanies[0];
  } else if (article.signalType === 'company_move' || article.signalType === 'funding' || article.signalType === 'legal') {
    roles.primaryEntity = roles.relatedCompanies[0];
  } else if (article.signalType === 'tool_launch' || article.signalType === 'open_source') {
    roles.primaryEntity = roles.relatedModels[0] || roles.relatedCompanies[0] || 'Open Source Tooling';
  } else {
    roles.primaryEntity = roles.relatedCompanies[0] || roles.relatedModels[0];
  }

  return roles;
}

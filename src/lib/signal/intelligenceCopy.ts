import { AiNewsArticle, SignalType } from '../types/ai-news';

/**
 * Generates signal-type-specific analytical "Why it matters" copy and
 * populates the "What to watch next" and "Who is affected" arrays.
 */
export function enrichIntelligenceCopy(article: Partial<AiNewsArticle>): {
  whyItMatters: string[];
  whatChanged: string;
  whoIsAffected: string[];
  whatToWatchNext: string[];
} {
  const company = article.primaryEntity || article.company || article.sourceEntity;
  const signalType: SignalType = article.signalType || 'adjacent_signal';
  
  let whyItMatters: string[] = [];
  let whatChanged = '';
  let whoIsAffected: string[] = [];
  let whatToWatchNext: string[] = [];

  switch (signalType) {
    case 'benchmark':
      whyItMatters = [
        `Benchmarks shape which infrastructure vendors enterprises trust. If this benchmark gains adoption, it can influence buying decisions for inference stacks, agent workloads, and cloud GPU deployments.`,
      ];
      whatChanged = `${company ? company + ' published a' : 'A'} new benchmark shifting the evaluation standard.`;
      whoIsAffected = ['Enterprise AI Buyers', 'ML Researchers'];
      whatToWatchNext = ['Adoption by major model providers', 'Responses from competitors challenging the methodology'];
      break;

    case 'model_release':
      whyItMatters = [
        `Model releases change what builders can ship. This shifts the capabilities available to applications in this weight class or modality.`,
        `Watch API availability, pricing, context limits, benchmark validation, and early developer adoption.`
      ];
      whatChanged = `A new model was released or significantly updated${company ? ' by ' + company : ''}.`;
      whoIsAffected = ['AI Application Developers', 'Enterprise Integration Teams'];
      whatToWatchNext = ['Independent benchmark verification', 'Developer adoption rates', 'Pricing shifts from competitors'];
      break;

    case 'infrastructure':
      whyItMatters = [
        `Infrastructure updates affect the cost and speed of deploying AI at scale. This matters for teams building agents, copilots, and high-throughput inference systems.`,
        `Hardware and infrastructure moves are long-cycle — the strategic implications of this decision will be visible 18–36 months from now.`
      ];
      whatChanged = `A significant change in compute, networking, or serving infrastructure.`;
      whoIsAffected = ['Cloud Providers', 'Hardware Buyers', 'MLOps Teams'];
      whatToWatchNext = ['Supply chain downstream effects', 'Cost per token reductions'];
      break;

    case 'research_paper':
      whyItMatters = [
        `This research points to a technical direction that may influence future model training, inference efficiency, or evaluation standards.`,
        `Academic and lab output at this level often precedes product launches or regulatory conversations by 6–18 months.`
      ];
      whatChanged = `New peer-reviewed or lab-verified research was published.`;
      whoIsAffected = ['AI Researchers', 'Lab Leaders'];
      whatToWatchNext = ['Integration into open source repos', 'Follow-up papers attempting replication'];
      break;

    case 'tool_launch':
    case 'open_source':
      whyItMatters = [
        `Developer tooling accelerates or constrains what builders ship. This affects the default stack decisions being made across the ecosystem today.`,
        company ? `${company}'s developer surface directly competes with established toolchains — adoption metrics will confirm whether this reshapes workflows.` : `Open-source tooling at this level compounds quickly — watch for enterprise adoption and downstream integrations.`
      ];
      whatChanged = `A new developer tool, SDK, or framework was launched.`;
      whoIsAffected = ['AI Engineers', 'Open Source Maintainers'];
      whatToWatchNext = ['GitHub star velocity', 'Enterprise integrations', 'Developer community pushback'];
      break;

    case 'developer_repo':
      whyItMatters = [
        `This is a low-confidence developer signal from GitHub. It may indicate emerging tooling activity, but it needs adoption, source corroboration, or stronger release evidence before becoming main AI news.`,
        `Developer repository activity is tracked as an early-warning signal. Treat it as a weak indicator until star velocity, forks, or official source confirmation appears.`
      ];
      whatChanged = `A GitHub repository published an update or release.`;
      whoIsAffected = ['AI Engineers', 'Open Source Maintainers'];
      whatToWatchNext = ['Star/fork velocity over 30 days', 'Pickup by official sources or newsrooms', 'Package manager download trends'];
      break;

    case 'policy':
    case 'legal':
      whyItMatters = [
        `Regulatory or legal movement in AI changes the compliance surface for every organization deploying models or collecting training data.`,
        `Policy signals here tend to cascade — watch for industry responses, lobbyist activity, and changes in how labs communicate risk.`
      ];
      whatChanged = `A new legal precedent, lawsuit, or regulatory framework was introduced.`;
      whoIsAffected = ['General Counsel', 'Compliance Teams', 'Lab Executives'];
      whatToWatchNext = ['Counter-suits or appeals', 'Similar legislation in other jurisdictions'];
      break;

    case 'funding':
      whyItMatters = [
        `Capital allocation at this scale signals where sophisticated investors expect AI infrastructure or application value to concentrate.`,
        company ? `${company}'s funding round changes their competitive position and runway for model development and enterprise deals.` : `Follow where this capital goes — teams funded at this stage typically ship significant products within 12–24 months.`
      ];
      whatChanged = `A major capital injection into the AI ecosystem.`;
      whoIsAffected = ['Venture Capitalists', 'Competitors'];
      whatToWatchNext = ['Hiring surges at the funded entity', 'M&A activity'];
      break;

    case 'company_move':
      whyItMatters = [
        company ? `${company}'s position in the AI market is shifting. Corporate moves at this level usually signal product, talent, or capital strategy changes.` : `Strategic corporate activity in AI reshapes partnership networks, distribution channels, and enterprise trust dynamics.`,
        `Watch for secondary effects: talent movement, partnership announcements, and competitive responses from adjacent players.`
      ];
      whatChanged = `A strategic business decision altering market positioning.`;
      whoIsAffected = ['Industry Competitors', 'Partners'];
      whatToWatchNext = ['Executive departures/hires', 'Subsequent product pivots'];
      break;

    default:
      whyItMatters = [
        `${article.title || 'This development'} sits at the intersection of AI capability and market adoption.`,
        `Monitoring how this plays out will help distinguish signal from noise in the current AI landscape.`
      ];
      whatChanged = `A notable signal in the broader AI ecosystem.`;
      whoIsAffected = ['General Industry Observers'];
      whatToWatchNext = ['Corroboration from official sources'];
      break;
  }

  return { whyItMatters, whatChanged, whoIsAffected, whatToWatchNext };
}

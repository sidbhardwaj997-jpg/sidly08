import { JobRequisition, SkillMatchBreakdown } from '../types/recruiting';

const SKILL_ALIASES: Record<string, string[]> = {
  'sap fico': ['fico', 'fi/co', 'finance', 'controlling', 's/4hana finance'],
  's/4hana finance': ['sap fico', 's4hana finance', 'simple finance', 'central finance'],
  'general ledger': ['gl', 'new gl', 'fi-gl'],
  'asset accounting': ['fi-aa', 'aa'],
  'co-pa': ['copa', 'profitability analysis'],
  'gst india': ['gst', 'taxation', 'cin'],
  'successfactors ec': ['employee central', 'ec', 'sf ec', 'successfactors'],
  'recruiting management': ['rcm', 'sf rcm', 'recruiting'],
  'onboarding 2.0': ['onb', 'onb 2.0', 'onboarding'],
  'role-based permissions': ['rbp', 'permissions'],
  mdf: ['metadata framework', 'mdf objects'],
  'sap mm': ['mm', 'materials management', 's/4hana mm'],
  's/4hana procurement': ['procurement', 'purchasing', 'mm-pur'],
  'inventory management': ['mm-im', 'im', 'warehouse'],
  'ariba integration': ['ariba', 'cig', 'sap ariba'],
  'pricing procedure': ['pricing', 'condition technique'],
  'sap sd': ['sd', 'sales and distribution', 's/4hana sd'],
  'order-to-cash': ['o2c', 'otc', 'order to cash'],
  'credit management': ['fscm credit', 'credit'],
  'e-invoicing': ['einvoice', 'irn', 'gst'],
  gts: ['global trade services', 'foreign trade'],
  'abap on hana': ['abap', 's/4hana abap', 'abap 7.5'],
  'cds views': ['cds', 'core data services'],
  rap: ['restful abap', 'abap rap', 'bopf'],
  odata: ['odata v2', 'odata v4', 'gateway'],
  amdp: ['abap managed database procedures'],
  'sap fiori elements': ['fiori', 'sapui5', 'fiori elements'],
  'sap btp': ['btp', 'business technology platform', 'scp'],
  'cap node.js': ['cap', 'capm', 'cloud application programming'],
  sapui5: ['ui5', 'fiori', 'sap fiori'],
  'sap build process automation': ['sbpa', 'workflow', 'build process automation'],
  'cloud foundry': ['cf', 'btp runtime'],
  'integration suite': ['cpi', 'hci', 'sap cpi', 'cloud integration'],
};

function normalizeSkill(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function skillsMatch(requiredSkill: string, candidateSkills: string[]): boolean {
  const reqNorm = normalizeSkill(requiredSkill);
  const aliases = SKILL_ALIASES[reqNorm] ?? [];

  return candidateSkills.some((candRaw) => {
    const candNorm = normalizeSkill(candRaw);
    if (!candNorm) return false;
    if (candNorm === reqNorm) return true;
    if (candNorm.includes(reqNorm) || reqNorm.includes(candNorm)) return true;
    if (aliases.some((alias) => candNorm === alias || candNorm.includes(alias))) return true;

    // Token-level overlap for multi-word SAP skills (require at least 2 meaningful tokens or exact strong token)
    const reqTokens = reqNorm.split(/[\s/,-]+/).filter((t) => t.length > 2 && t !== 'sap');
    const candTokens = candNorm.split(/[\s/,-]+/).filter((t) => t.length > 2 && t !== 'sap');
    if (reqTokens.length > 0 && candTokens.length > 0) {
      const overlap = reqTokens.filter((t) => candTokens.includes(t));
      if (overlap.length >= Math.min(2, reqTokens.length)) {
        return true;
      }
    }
    return false;
  });
}

export function calculateSkillMatch(
  input: {
    skills: string[];
    experienceYears: number;
    expectedCtcLpa: number;
  },
  requisition: JobRequisition
): SkillMatchBreakdown {
  const reqSkills = requisition.skills.filter((s) => s.trim().length > 0);
  const candSkills = input.skills.filter((s) => s.trim().length > 0);

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const reqSkill of reqSkills) {
    if (skillsMatch(reqSkill, candSkills)) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  // 1. Skill Overlap Score (0 to 60 points)
  const skillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  // Slight breadth bonus if candidate brings additional relevant SAP skills beyond minimal match
  const breadthBonus =
    candSkills.length > matchedSkills.length && matchedSkills.length > 0 ? 3 : 0;
  const skillScore = Math.min(60, Math.round(skillRatio * 57 + breadthBonus));

  // 2. Experience Fit Score (0 to 25 points)
  let experienceScore = 0;
  const minExp = Math.max(0, requisition.minExperience);
  const exp = Math.max(0, input.experienceYears);

  if (minExp === 0) {
    experienceScore = 25;
  } else if (exp >= minExp) {
    // Sweet spot: minExp to minExp + 4 gives full 25; very senior still gets 23-25
    experienceScore = exp <= minExp + 6 ? 25 : 23;
  } else {
    const gapRatio = exp / minExp;
    experienceScore = Math.max(4, Math.round(gapRatio * 23));
  }

  // 3. CTC Budget Fit Score (0 to 15 points)
  let budgetScore = 0;
  const budget = Math.max(1, requisition.maxCtcBudget);
  const expected = Math.max(0, input.expectedCtcLpa);

  if (expected <= budget) {
    budgetScore = 15;
  } else {
    const overrunPct = (expected - budget) / budget;
    if (overrunPct <= 0.1) {
      budgetScore = 10;
    } else if (overrunPct <= 0.25) {
      budgetScore = 5;
    } else {
      budgetScore = 1;
    }
  }

  const totalScore = Math.max(0, Math.min(100, skillScore + experienceScore + budgetScore));

  return {
    totalScore,
    skillScore,
    experienceScore,
    budgetScore,
    matchedSkills,
    missingSkills,
  };
}

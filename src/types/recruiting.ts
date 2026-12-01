export type PipelineStage =
  | 'Applied'
  | 'Screened'
  | 'Interview'
  | 'Offered'
  | 'Hired'
  | 'Rejected';

export const ACTIVE_FUNNEL_STAGES: PipelineStage[] = [
  'Applied',
  'Screened',
  'Interview',
  'Offered',
  'Hired',
];

export const ALL_STAGES: PipelineStage[] = [
  'Applied',
  'Screened',
  'Interview',
  'Offered',
  'Hired',
  'Rejected',
];

export type NoticePeriod =
  | 'Immediate'
  | '15 Days'
  | '30 Days'
  | '60 Days'
  | '90 Days';

export interface JobRequisition {
  id: string;
  role: string;
  practice: string;
  skills: string[];
  minExperience: number;
  maxCtcBudget: number; // in LPA
  openSlots: number;
  location: string;
  hiringManager: string;
  createdDate: string; // YYYY-MM-DD
  status: 'Open' | 'On Hold' | 'Closed';
}

export interface SkillMatchBreakdown {
  totalScore: number; // 0-100
  skillScore: number; // 0-60
  experienceScore: number; // 0-25
  budgetScore: number; // 0-15
  matchedSkills: string[];
  missingSkills: string[];
}

export interface InterviewScorecard {
  technicalRating: number; // 1-5
  hrRating: number; // 1-5
  overallRating: number; // 1-5 (1 decimal)
  interviewer: string;
  remarks: string;
  updatedAt: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  location: string;
  requisitionId: string;
  role: string;
  practice: string;
  skills: string[];
  experienceYears: number;
  expectedCtcLpa: number;
  offeredCtcLpa?: number;
  noticePeriod: NoticePeriod;
  aiMatchScore: number; // 0-100
  matchBreakdown: SkillMatchBreakdown;
  interviewRating: number | null; // 1-5
  scorecard?: InterviewScorecard;
  stage: PipelineStage;
  appliedDate: string; // YYYY-MM-DD
  daysInPipeline: number;
  joiningDate?: string; // YYYY-MM-DD
}

export interface FunnelStageMetric {
  stage: PipelineStage;
  count: number;
  percentageOfTotal: number;
  cumulativeCount: number;
  conversionFromPrevious: number | null;
}

export interface FunnelReport {
  totalCandidates: number;
  activePipelineCount: number;
  hiredCount: number;
  rejectedCount: number;
  overallConversionRate: number;
  offerToHireRate: number;
  avgTimeToHireDays: number;
  avgActiveDaysInPipeline: number;
  stages: FunnelStageMetric[];
  practiceBreakdown: {
    practice: string;
    total: number;
    hired: number;
    avgDaysToHire: number | null;
  }[];
}

export interface PracticeBudgetRow {
  practice: string;
  openRequisitions: number;
  totalSlots: number;
  filledSlots: number;
  activeOffers: number;
  approvedBudgetLpa: number;
  committedCtcLpa: number;
  remainingBudgetLpa: number;
  utilizationPct: number;
}

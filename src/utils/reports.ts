import {
  ACTIVE_FUNNEL_STAGES,
  Candidate,
  FunnelReport,
  FunnelStageMetric,
  JobRequisition,
  PipelineStage,
  PracticeBudgetRow,
} from '../types/recruiting';

const STAGE_ORDER: Record<PipelineStage, number> = {
  Applied: 0,
  Screened: 1,
  Interview: 2,
  Offered: 3,
  Hired: 4,
  Rejected: -1,
};

export function computeFunnelMetrics(candidates: Candidate[]): FunnelReport {
  const totalCandidates = candidates.length;
  const rejectedCount = candidates.filter((c) => c.stage === 'Rejected').length;
  const hiredCandidates = candidates.filter((c) => c.stage === 'Hired');
  const offeredOrHired = candidates.filter(
    (c) => c.stage === 'Offered' || c.stage === 'Hired'
  );
  const activePipeline = candidates.filter(
    (c) => c.stage !== 'Hired' && c.stage !== 'Rejected'
  );

  // Cumulative progression: how many candidates reached at least stage X
  // Note: Rejected candidates reached at least Screened if they have a scorecard, else Applied.
  const reachedStageCount = (targetIdx: number): number => {
    return candidates.filter((c) => {
      if (c.stage !== 'Rejected') {
        return STAGE_ORDER[c.stage] >= targetIdx;
      }
      // If rejected, infer furthest stage reached from scorecard presence
      if (c.scorecard) {
        return targetIdx <= 2; // reached Interview before rejection
      }
      return targetIdx <= 1; // reached Screened or Applied
    }).length;
  };

  const stages: FunnelStageMetric[] = ACTIVE_FUNNEL_STAGES.map((stage, idx) => {
    const exactCount = candidates.filter((c) => c.stage === stage).length;
    const cumulativeCount = reachedStageCount(idx);
    const prevCumulative = idx > 0 ? reachedStageCount(idx - 1) : null;
    const conversionFromPrevious =
      prevCumulative && prevCumulative > 0
        ? Math.round((cumulativeCount / prevCumulative) * 100)
        : null;

    return {
      stage,
      count: exactCount,
      cumulativeCount,
      percentageOfTotal:
        totalCandidates > 0 ? Math.round((exactCount / totalCandidates) * 100) : 0,
      conversionFromPrevious,
    };
  });

  const overallConversionRate =
    totalCandidates > 0
      ? Number(((hiredCandidates.length / totalCandidates) * 100).toFixed(1))
      : 0;

  const offerToHireRate =
    offeredOrHired.length > 0
      ? Math.round((hiredCandidates.length / offeredOrHired.length) * 100)
      : 0;

  const avgTimeToHireDays =
    hiredCandidates.length > 0
      ? Number(
          (
            hiredCandidates.reduce((sum, c) => sum + c.daysInPipeline, 0) /
            hiredCandidates.length
          ).toFixed(1)
        )
      : 0;

  const avgActiveDaysInPipeline =
    activePipeline.length > 0
      ? Number(
          (
            activePipeline.reduce((sum, c) => sum + c.daysInPipeline, 0) /
            activePipeline.length
          ).toFixed(1)
        )
      : 0;

  const practices = Array.from(new Set(candidates.map((c) => c.practice))).sort();
  const practiceBreakdown = practices.map((practice) => {
    const group = candidates.filter((c) => c.practice === practice);
    const hired = group.filter((c) => c.stage === 'Hired');
    const avgDays =
      hired.length > 0
        ? Number(
            (
              hired.reduce((sum, c) => sum + c.daysInPipeline, 0) / hired.length
            ).toFixed(1)
          )
        : null;
    return {
      practice,
      total: group.length,
      hired: hired.length,
      avgDaysToHire: avgDays,
    };
  });

  return {
    totalCandidates,
    activePipelineCount: activePipeline.length,
    hiredCount: hiredCandidates.length,
    rejectedCount,
    overallConversionRate,
    offerToHireRate,
    avgTimeToHireDays,
    avgActiveDaysInPipeline,
    stages,
    practiceBreakdown,
  };
}

export function computePracticeBudgetReport(
  requisitions: JobRequisition[],
  candidates: Candidate[]
): PracticeBudgetRow[] {
  const practiceSet = new Set<string>();
  requisitions.forEach((r) => practiceSet.add(r.practice));
  candidates.forEach((c) => practiceSet.add(c.practice));

  const rows: PracticeBudgetRow[] = Array.from(practiceSet).map((practice) => {
    const practiceReqs = requisitions.filter(
      (r) => r.practice === practice && r.status === 'Open'
    );
    const practiceCands = candidates.filter((c) => c.practice === practice);

    const openRequisitions = practiceReqs.length;
    const totalSlots = practiceReqs.reduce((sum, r) => sum + r.openSlots, 0);
    const filledSlots = practiceCands.filter((c) => c.stage === 'Hired').length;
    const activeOffers = practiceCands.filter((c) => c.stage === 'Offered').length;

    const approvedBudgetLpa = Number(
      practiceReqs
        .reduce((sum, r) => sum + r.maxCtcBudget * r.openSlots, 0)
        .toFixed(2)
    );

    const committedCtcLpa = Number(
      practiceCands
        .filter((c) => c.stage === 'Hired' || c.stage === 'Offered')
        .reduce((sum, c) => sum + (c.offeredCtcLpa ?? c.expectedCtcLpa), 0)
        .toFixed(2)
    );

    const remainingBudgetLpa = Number(
      (approvedBudgetLpa - committedCtcLpa).toFixed(2)
    );

    const utilizationPct =
      approvedBudgetLpa > 0
        ? Number(((committedCtcLpa / approvedBudgetLpa) * 100).toFixed(1))
        : 0;

    return {
      practice,
      openRequisitions,
      totalSlots,
      filledSlots,
      activeOffers,
      approvedBudgetLpa,
      committedCtcLpa,
      remainingBudgetLpa,
      utilizationPct,
    };
  });

  return rows.sort((a, b) => b.approvedBudgetLpa - a.approvedBudgetLpa);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportBudgetReportCsv(rows: PracticeBudgetRow[]): void {
  const headers = [
    'SAP Practice',
    'Open Requisitions',
    'Open Slots',
    'Hired Slots',
    'Active Offers',
    'Approved CTC Budget (LPA)',
    'Committed / Offered CTC (LPA)',
    'Remaining Budget (LPA)',
    'Budget Utilization (%)',
  ];

  const totals = rows.reduce(
    (acc, r) => ({
      openRequisitions: acc.openRequisitions + r.openRequisitions,
      totalSlots: acc.totalSlots + r.totalSlots,
      filledSlots: acc.filledSlots + r.filledSlots,
      activeOffers: acc.activeOffers + r.activeOffers,
      approvedBudgetLpa: acc.approvedBudgetLpa + r.approvedBudgetLpa,
      committedCtcLpa: acc.committedCtcLpa + r.committedCtcLpa,
      remainingBudgetLpa: acc.remainingBudgetLpa + r.remainingBudgetLpa,
    }),
    {
      openRequisitions: 0,
      totalSlots: 0,
      filledSlots: 0,
      activeOffers: 0,
      approvedBudgetLpa: 0,
      committedCtcLpa: 0,
      remainingBudgetLpa: 0,
    }
  );

  const totalUtil =
    totals.approvedBudgetLpa > 0
      ? Number(((totals.committedCtcLpa / totals.approvedBudgetLpa) * 100).toFixed(1))
      : 0;

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.practice,
        r.openRequisitions,
        r.totalSlots,
        r.filledSlots,
        r.activeOffers,
        r.approvedBudgetLpa.toFixed(2),
        r.committedCtcLpa.toFixed(2),
        r.remainingBudgetLpa.toFixed(2),
        `${r.utilizationPct}%`,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
    [
      'Total / Consolidated',
      totals.openRequisitions,
      totals.totalSlots,
      totals.filledSlots,
      totals.activeOffers,
      totals.approvedBudgetLpa.toFixed(2),
      totals.committedCtcLpa.toFixed(2),
      totals.remainingBudgetLpa.toFixed(2),
      `${totalUtil}%`,
    ]
      .map(escapeCsvCell)
      .join(','),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'orane-practice-ctc-budget-utilization.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

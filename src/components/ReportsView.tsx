import { Download } from 'lucide-react';
import { Candidate, JobRequisition } from '../types/recruiting';
import {
  computeFunnelMetrics,
  computePracticeBudgetReport,
  exportBudgetReportCsv,
} from '../utils/reports';

interface ReportsViewProps {
  requisitions: JobRequisition[];
  candidates: Candidate[];
}

export function ReportsView({ requisitions, candidates }: ReportsViewProps) {
  const funnel = computeFunnelMetrics(candidates);
  const budgetRows = computePracticeBudgetReport(requisitions, candidates);

  const totals = budgetRows.reduce(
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

  const totalUtilizationPct =
    totals.approvedBudgetLpa > 0
      ? Number(((totals.committedCtcLpa / totals.approvedBudgetLpa) * 100).toFixed(1))
      : 0;

  const maxStageCumulative = Math.max(
    1,
    ...funnel.stages.map((s) => s.cumulativeCount)
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#0A2540]">
          Dynamic Recruiting Business Reports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time executive analytics synchronized automatically with requisition budgets, pipeline progressions, and offer records.
        </p>
      </div>

      {/* Report 1: Recruitment Funnel Conversion & Avg. Time-to-Hire */}
      <section className="rounded-lg border border-[#DDE3EC] bg-white">
        <div className="border-b border-[#DDE3EC] px-6 py-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#0A2540]">
                Report 1: Recruitment Funnel Conversion &amp; Avg. Time-to-Hire
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Stage-by-stage progression across all 5 active funnel stages with conversion ratios and hiring cycle velocity
              </p>
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              Rejected pool: <span className="font-mono font-semibold text-rose-700">{funnel.rejectedCount}</span> candidates
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
              <div className="text-xs font-medium text-slate-500">
                Total Applications
              </div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
                {funnel.totalCandidates}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {funnel.activePipelineCount} currently active
              </div>
            </div>

            <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
              <div className="text-xs font-medium text-slate-500">
                Applied-to-Hire Conversion
              </div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0D7A7B] tabular-nums">
                {funnel.overallConversionRate}%
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {funnel.hiredCount} total hires completed
              </div>
            </div>

            <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
              <div className="text-xs font-medium text-slate-500">
                Offer-to-Hire Ratio
              </div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
                {funnel.offerToHireRate}%
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Hired vs. total offers extended
              </div>
            </div>

            <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
              <div className="text-xs font-medium text-slate-500">
                Avg. Time-to-Hire
              </div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
                {funnel.avgTimeToHireDays > 0 ? `${funnel.avgTimeToHireDays} Days` : '—'}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                Active pipeline avg: {funnel.avgActiveDaysInPipeline} days
              </div>
            </div>
          </div>

          {/* Visual 5-Stage Funnel Bar Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>5-Stage Cumulative Funnel Progression (Applied &rarr; Hired)</span>
              <span>Current Stage Headcount &amp; Step Conversion</span>
            </div>

            <div className="space-y-3">
              {funnel.stages.map((item, idx) => {
                const widthPct = Math.max(
                  4,
                  Math.round((item.cumulativeCount / maxStageCumulative) * 100)
                );
                const barColors = [
                  'bg-[#0A2540]',
                  'bg-[#13406E]',
                  'bg-[#1A5B7A]',
                  'bg-[#0D7A7B]',
                  'bg-emerald-600',
                ];
                return (
                  <div
                    key={item.stage}
                    className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-2 flex items-center justify-between sm:block">
                      <div className="text-sm font-semibold text-[#0A2540]">
                        {idx + 1}. {item.stage}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {item.count} currently in stage
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <div className="h-8 w-full overflow-hidden rounded-md bg-slate-100">
                        <div
                          className={`flex h-full items-center px-3 text-xs font-medium text-white transition-all duration-300 ${barColors[idx]}`}
                          style={{ width: `${widthPct}%` }}
                        >
                          <span className="font-mono tabular-nums whitespace-nowrap">
                            {item.cumulativeCount} reached
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-3 flex items-center justify-between sm:justify-end sm:gap-4 text-xs tabular-nums">
                      <span className="text-slate-600">
                        Pool share:{' '}
                        <strong className="font-mono text-[#0A2540]">
                          {item.percentageOfTotal}%
                        </strong>
                      </span>
                      <span className="font-mono font-semibold text-[#0D7A7B] min-w-[78px] text-right">
                        {item.conversionFromPrevious !== null
                          ? `${item.conversionFromPrevious}% conv`
                          : 'Entry'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Report 2: Practice-Wise Open Requisitions & CTC Budget Utilization */}
      <section className="rounded-lg border border-[#DDE3EC] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#DDE3EC] px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[#0A2540]">
              Report 2: Practice-Wise Open Requisitions &amp; CTC Budget Utilization
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Approved slot budget (Max CTC &times; Open Slots) compared against committed Offered &amp; Hired CTC across SAP practices
            </p>
          </div>

          <button
            type="button"
            onClick={() => exportBudgetReportCsv(budgetRows)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0A2540]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2540] hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#0D7A7B]" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EC] bg-[#F8FAFC] text-xs font-medium text-slate-500">
                <th className="px-5 py-3">SAP Practice</th>
                <th className="px-4 py-3 text-right">Open Reqs</th>
                <th className="px-4 py-3 text-right">Open Slots</th>
                <th className="px-4 py-3 text-right">Hired / Offered</th>
                <th className="px-4 py-3 text-right">Approved Budget (LPA)</th>
                <th className="px-4 py-3 text-right">Offered / Hired CTC (LPA)</th>
                <th className="px-4 py-3 text-right">Remaining (LPA)</th>
                <th className="px-5 py-3 text-right">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {budgetRows.map((row) => {
                const isOver = row.utilizationPct > 100;
                const isHigh = row.utilizationPct >= 75 && row.utilizationPct <= 100;
                return (
                  <tr key={row.practice} className="hover:bg-slate-50/75">
                    <td className="px-5 py-3.5 font-semibold text-[#0A2540] whitespace-nowrap">
                      {row.practice}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {row.openRequisitions}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {row.totalSlots}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-emerald-700">
                        {row.filledSlots}
                      </span>{' '}
                      / <span className="text-[#0D7A7B]">{row.activeOffers}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {row.approvedBudgetLpa.toFixed(1)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                      {row.committedCtcLpa.toFixed(1)}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-mono text-xs font-medium tabular-nums ${
                        row.remainingBudgetLpa < 0 ? 'text-rose-700' : 'text-slate-700'
                      }`}
                    >
                      {row.remainingBudgetLpa.toFixed(1)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2.5">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              isOver
                                ? 'bg-rose-600'
                                : isHigh
                                  ? 'bg-[#0D7A7B]'
                                  : 'bg-[#0A2540]'
                            }`}
                            style={{ width: `${Math.min(100, row.utilizationPct)}%` }}
                          />
                        </div>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums w-12 text-right ${
                            isOver
                              ? 'text-rose-700'
                              : isHigh
                                ? 'text-[#0D7A7B]'
                                : 'text-[#0A2540]'
                          }`}
                        >
                          {row.utilizationPct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#DDE3EC] bg-[#F8FAFC] text-xs font-semibold text-[#0A2540]">
                <td className="px-5 py-3.5">Consolidated Total</td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.openRequisitions}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.totalSlots}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.filledSlots} / {totals.activeOffers}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.approvedBudgetLpa.toFixed(1)}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.committedCtcLpa.toFixed(1)}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                  {totals.remainingBudgetLpa.toFixed(1)}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-[#0D7A7B] tabular-nums">
                  {totalUtilizationPct}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

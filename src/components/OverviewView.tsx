import { ArrowRight, ClipboardCheck, FileText } from 'lucide-react';
import { Candidate, JobRequisition } from '../types/recruiting';
import { computeFunnelMetrics } from '../utils/reports';
import { NavSection } from './Sidebar';
import { StageIndicator } from './StageIndicator';

interface OverviewViewProps {
  requisitions: JobRequisition[];
  candidates: Candidate[];
  onNavigate: (section: NavSection) => void;
  onOpenScorecard: (candidate: Candidate) => void;
  onOpenOfferLetter: (candidate: Candidate) => void;
  onSelectRequisitionFilter: (reqId: string) => void;
}

export function OverviewView({
  requisitions,
  candidates,
  onNavigate,
  onOpenScorecard,
  onOpenOfferLetter,
  onSelectRequisitionFilter,
}: OverviewViewProps) {
  const openReqs = requisitions.filter((r) => r.status === 'Open');
  const totalOpenSlots = openReqs.reduce((sum, r) => sum + r.openSlots, 0);
  const funnel = computeFunnelMetrics(candidates);

  const avgSkillMatch =
    candidates.length > 0
      ? Math.round(
          candidates.reduce((sum, c) => sum + c.aiMatchScore, 0) / candidates.length
        )
      : 0;

  const priorityCandidates = [...candidates]
    .filter((c) => c.stage === 'Offered' || c.stage === 'Interview' || c.stage === 'Hired')
    .sort((a, b) => {
      const order: Record<string, number> = { Offered: 0, Interview: 1, Hired: 2 };
      const diff = (order[a.stage] ?? 9) - (order[b.stage] ?? 9);
      return diff !== 0 ? diff : b.aiMatchScore - a.aiMatchScore;
    })
    .slice(0, 7);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0A2540]">
            SAP Practice Recruiting Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live overview of open SAP requisitions, candidate skill-match scoring, and hiring velocity across Orane Consulting.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D7A7B] hover:text-[#0A6364] whitespace-nowrap shrink-0"
        >
          <span>View Full Business Reports</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-[#DDE3EC] bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            Open Requisitions
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
              {openReqs.length}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {totalOpenSlots} open slots
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Across {new Set(openReqs.map((r) => r.practice)).size} SAP practices
          </div>
        </div>

        <div className="rounded-lg border border-[#DDE3EC] bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            Active Candidate Pipeline
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
              {funnel.activePipelineCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              of {funnel.totalCandidates} total
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {funnel.hiredCount} hired · {funnel.rejectedCount} rejected
          </div>
        </div>

        <div className="rounded-lg border border-[#DDE3EC] bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            Avg. AI Skill-Match Score
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-[#0D7A7B] tabular-nums">
              {avgSkillMatch}%
            </span>
            <span className="text-xs text-slate-500">pool fit</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {candidates.filter((c) => c.aiMatchScore >= 80).length} candidates &ge; 80% match
          </div>
        </div>

        <div className="rounded-lg border border-[#DDE3EC] bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            Avg. Time-to-Hire
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-[#0A2540] tabular-nums">
              {funnel.avgTimeToHireDays > 0 ? `${funnel.avgTimeToHireDays}d` : '—'}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {funnel.overallConversionRate}% hire rate
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            Offer-to-Hire ratio: {funnel.offerToHireRate}%
          </div>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Priority Candidate Actions */}
        <section className="rounded-lg border border-[#DDE3EC] bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#DDE3EC] px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#0A2540]">
                Active Interviews &amp; Offers
              </h2>
              <p className="text-xs text-slate-500">
                Review interview scorecards, advance pipeline stages, or generate offer letters
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('candidates')}
              className="text-xs font-semibold text-[#0D7A7B] hover:text-[#0A6364] whitespace-nowrap shrink-0"
            >
              All Candidates
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDE3EC] bg-[#F8FAFC] text-xs font-medium text-slate-500">
                  <th className="px-4 py-2.5">Candidate</th>
                  <th className="px-4 py-2.5">Practice</th>
                  <th className="px-4 py-2.5 text-right">AI Match</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {priorityCandidates.map((cand) => (
                  <tr key={cand.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{cand.name}</div>
                      <div className="text-xs text-slate-500">
                        {cand.experienceYears} yrs · {cand.location}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {cand.practice}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                      {cand.aiMatchScore}%
                    </td>
                    <td className="px-4 py-3">
                      <StageIndicator stage={cand.stage} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenScorecard(cand)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5 text-[#0A2540]" aria-hidden="true" />
                          <span>Scorecard</span>
                        </button>
                        {(cand.stage === 'Offered' || cand.stage === 'Hired') && (
                          <button
                            type="button"
                            onClick={() => onOpenOfferLetter(cand)}
                            className="inline-flex items-center gap-1 rounded bg-[#0D7A7B] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0A6364] whitespace-nowrap"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Offer</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Open Requisitions Snapshot */}
        <section className="rounded-lg border border-[#DDE3EC] bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#DDE3EC] px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#0A2540]">
                Open SAP Requisitions
              </h2>
              <p className="text-xs text-slate-500">
                Select a requisition to inspect linked applicants
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('requisitions')}
              className="text-xs font-semibold text-[#0D7A7B] hover:text-[#0A6364] whitespace-nowrap shrink-0"
            >
              Manage All
            </button>
          </div>

          <div className="divide-y divide-[#EEF2F6]">
            {openReqs.slice(0, 6).map((req) => {
              const linked = candidates.filter((c) => c.requisitionId === req.id);
              const hired = linked.filter((c) => c.stage === 'Hired').length;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => {
                    onSelectRequisitionFilter(req.id);
                    onNavigate('candidates');
                  }}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#0A2540]">
                      {req.role}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-mono">{req.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{req.practice}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Max {req.maxCtcBudget} LPA</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-xs font-semibold text-[#0D7A7B] tabular-nums">
                      {hired}/{req.openSlots} filled
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {linked.length} applicants
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

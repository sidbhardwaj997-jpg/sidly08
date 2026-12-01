import { Plus, Search, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Candidate, JobRequisition } from '../types/recruiting';

interface RequisitionsViewProps {
  requisitions: JobRequisition[];
  candidates: Candidate[];
  onOpenNewRequisition: () => void;
  onAddCandidateForReq: (reqId: string) => void;
  onViewCandidatesForReq: (reqId: string) => void;
}

export function RequisitionsView({
  requisitions,
  candidates,
  onOpenNewRequisition,
  onAddCandidateForReq,
  onViewCandidatesForReq,
}: RequisitionsViewProps) {
  const [search, setSearch] = useState('');
  const [practiceFilter, setPracticeFilter] = useState<string>('ALL');

  const practices = Array.from(new Set(requisitions.map((r) => r.practice))).sort();

  const filtered = requisitions.filter((req) => {
    const matchesPractice =
      practiceFilter === 'ALL' || req.practice === practiceFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      req.role.toLowerCase().includes(q) ||
      req.id.toLowerCase().includes(q) ||
      req.practice.toLowerCase().includes(q) ||
      req.skills.some((s) => s.toLowerCase().includes(q));
    return matchesPractice && matchesQuery;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0A2540]">
            SAP Job Requisitions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage open SAP practice roles, required skill matrices, experience thresholds, and approved CTC budgets.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewRequisition}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0D7A7B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A6364] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Create Job Requisition</span>
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#DDE3EC] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search role, req ID, or SAP skill..."
            aria-label="Search job requisitions"
            className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D7A7B] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPracticeFilter('ALL')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              practiceFilter === 'ALL'
                ? 'bg-[#0A2540] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            All Practices
          </button>
          {practices.map((practice) => (
            <button
              key={practice}
              type="button"
              onClick={() => setPracticeFilter(practice)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                practiceFilter === practice
                  ? 'bg-[#0A2540] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {practice}
            </button>
          ))}
        </div>
      </div>

      {/* Requisitions Data Grid */}
      <div className="overflow-hidden rounded-lg border border-[#DDE3EC] bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="text-sm font-medium text-slate-900">
              No requisitions match your current filter
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search terms or create a new SAP Job Requisition.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPracticeFilter('ALL');
              }}
              className="mt-4 rounded-md border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDE3EC] bg-[#F8FAFC] text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">Req ID &amp; Role</th>
                  <th className="px-4 py-3">Practice</th>
                  <th className="px-4 py-3">Required Skills</th>
                  <th className="px-4 py-3 text-right">Min Exp</th>
                  <th className="px-4 py-3 text-right">Max Budget</th>
                  <th className="px-4 py-3 text-right">Slots (Filled)</th>
                  <th className="px-4 py-3 text-right">Applicants</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {filtered.map((req) => {
                  const linked = candidates.filter((c) => c.requisitionId === req.id);
                  const hired = linked.filter((c) => c.stage === 'Hired').length;
                  const offered = linked.filter((c) => c.stage === 'Offered').length;

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/75">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono text-xs font-medium text-[#0D7A7B]">
                          {req.id}
                        </div>
                        <div className="mt-0.5 font-semibold text-[#0A2540]">
                          {req.role}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {req.location} · Mgr: {req.hiringManager}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs font-medium text-slate-700 whitespace-nowrap">
                        {req.practice}
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-xs">
                        <div className="text-xs leading-relaxed text-slate-600">
                          {req.skills.join(' · ')}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                        {req.minExperience} yrs
                      </td>
                      <td className="px-4 py-3.5 align-top text-right font-mono text-xs font-semibold text-[#0A2540] tabular-nums whitespace-nowrap">
                        {req.maxCtcBudget} LPA
                      </td>
                      <td className="px-4 py-3.5 align-top text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-[#0A2540]">{req.openSlots}</span>
                        <span className="text-slate-500">
                          {' '}
                          ({hired} hired{offered > 0 ? `, ${offered} off` : ''})
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                        {linked.length}
                      </td>
                      <td className="px-4 py-3.5 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewCandidatesForReq(req.id)}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <Users className="h-3.5 w-3.5 text-[#0A2540]" aria-hidden="true" />
                            <span>Pipeline</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddCandidateForReq(req.id)}
                            className="inline-flex items-center gap-1 rounded bg-[#0D7A7B] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#0A6364] whitespace-nowrap"
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Apply</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

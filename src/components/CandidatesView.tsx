import {
  ArrowRight,
  ClipboardCheck,
  Columns3,
  FileText,
  List,
  Search,
  Star,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import {
  ALL_STAGES,
  Candidate,
  JobRequisition,
  PipelineStage,
} from '../types/recruiting';
import { StageIndicator } from './StageIndicator';

interface CandidatesViewProps {
  candidates: Candidate[];
  requisitions: JobRequisition[];
  selectedReqFilter: string;
  onChangeReqFilter: (reqId: string) => void;
  onOpenAddCandidate: () => void;
  onOpenScorecard: (candidate: Candidate) => void;
  onOpenOfferLetter: (candidate: Candidate) => void;
  onQuickAdvanceStage: (candidateId: string, nextStage: PipelineStage) => void;
}

const NEXT_STAGE_MAP: Partial<Record<PipelineStage, PipelineStage>> = {
  Applied: 'Screened',
  Screened: 'Interview',
  Interview: 'Offered',
  Offered: 'Hired',
};

export function CandidatesView({
  candidates,
  requisitions,
  selectedReqFilter,
  onChangeReqFilter,
  onOpenAddCandidate,
  onOpenScorecard,
  onOpenOfferLetter,
  onQuickAdvanceStage,
}: CandidatesViewProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | PipelineStage>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');

  const filtered = candidates.filter((cand) => {
    const matchesReq =
      selectedReqFilter === 'ALL' || cand.requisitionId === selectedReqFilter;
    const matchesStage =
      stageFilter === 'ALL' || cand.stage === stageFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      cand.name.toLowerCase().includes(q) ||
      cand.role.toLowerCase().includes(q) ||
      cand.practice.toLowerCase().includes(q) ||
      cand.location.toLowerCase().includes(q) ||
      cand.skills.some((s) => s.toLowerCase().includes(q));
    return matchesReq && matchesStage && matchesSearch;
  });

  const stageCounts = ALL_STAGES.reduce(
    (acc, stage) => {
      acc[stage] = candidates.filter(
        (c) =>
          (selectedReqFilter === 'ALL' || c.requisitionId === selectedReqFilter) &&
          c.stage === stage
      ).length;
      return acc;
    },
    {} as Record<PipelineStage, number>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0A2540]">
            Candidate Pipeline &amp; Scorecards
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Evaluate AI skill-match scores, advance candidates across hiring stages, log interview ratings, and issue offer letters.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-md border border-[#DDE3EC] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Data Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'board'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stage Board</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddCandidate}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0D7A7B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A6364] whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="space-y-3 rounded-lg border border-[#DDE3EC] bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate name, SAP skill, or city..."
              aria-label="Search candidates"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D7A7B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="req-filter"
              className="text-xs font-medium text-slate-500 whitespace-nowrap"
            >
              Requisition:
            </label>
            <select
              id="req-filter"
              value={selectedReqFilter}
              onChange={(e) => onChangeReqFilter(e.target.value)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#0D7A7B] focus:outline-none"
            >
              <option value="ALL">All Open Requisitions ({requisitions.length})</option>
              {requisitions.map((req) => (
                <option key={req.id} value={req.id}>
                  {req.id} · {req.practice} ({req.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {viewMode === 'table' && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setStageFilter('ALL')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                stageFilter === 'ALL'
                  ? 'bg-[#0A2540] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              All Stages
            </button>
            {ALL_STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  stageFilter === stage
                    ? 'bg-[#0A2540] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <span>{stage}</span>
                <span
                  className={`font-mono tabular-nums ${
                    stageFilter === stage ? 'text-teal-200' : 'text-slate-400'
                  }`}
                >
                  {stageCounts[stage]}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="overflow-hidden rounded-lg border border-[#DDE3EC] bg-white">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-sm font-medium text-slate-900">
                No candidate applications match these filters
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Clear the active stage or requisition filters, or add a new candidate application.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStageFilter('ALL');
                  onChangeReqFilter('ALL');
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
                    <th className="px-4 py-3">Candidate &amp; Skills</th>
                    <th className="px-4 py-3">Linked Requisition</th>
                    <th className="px-4 py-3 text-right">Exp / Notice</th>
                    <th className="px-4 py-3 text-right">Expected CTC</th>
                    <th className="px-4 py-3 text-right">AI Match</th>
                    <th className="px-4 py-3 text-right">Rating</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {filtered.map((cand) => {
                    const nextStage = NEXT_STAGE_MAP[cand.stage];
                    const canOffer = cand.stage === 'Offered' || cand.stage === 'Hired';
                    return (
                      <tr key={cand.id} className="hover:bg-slate-50/75">
                        <td className="px-4 py-3.5 align-top max-w-xs">
                          <div className="font-semibold text-[#0A2540]">
                            {cand.name}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {cand.location} · <span className="font-mono">{cand.id}</span>
                          </div>
                          <div className="mt-1 text-xs leading-relaxed text-slate-600">
                            {cand.skills.slice(0, 4).join(' · ')}
                            {cand.skills.length > 4 ? ` +${cand.skills.length - 4}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="text-xs font-semibold text-slate-800">
                            {cand.practice}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 max-w-[180px] truncate">
                            {cand.role}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                            {cand.requisitionId}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                          <div className="font-mono text-xs font-medium text-slate-800 tabular-nums">
                            {cand.experienceYears} yrs
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {cand.noticePeriod}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top text-right font-mono text-xs font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                          {cand.expectedCtcLpa.toFixed(1)} LPA
                          {cand.offeredCtcLpa !== undefined && (
                            <div className="mt-0.5 text-[11px] font-medium text-[#0D7A7B]">
                              Off: {cand.offeredCtcLpa.toFixed(1)} LPA
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span
                              className={`font-mono text-xs font-semibold tabular-nums ${
                                cand.aiMatchScore >= 80
                                  ? 'text-[#0D7A7B]'
                                  : cand.aiMatchScore >= 60
                                    ? 'text-[#0A2540]'
                                    : 'text-amber-700'
                              }`}
                            >
                              {cand.aiMatchScore}%
                            </span>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${
                                  cand.aiMatchScore >= 80
                                    ? 'bg-[#0D7A7B]'
                                    : cand.aiMatchScore >= 60
                                      ? 'bg-[#0A2540]'
                                      : 'bg-amber-500'
                                }`}
                                style={{ width: `${cand.aiMatchScore}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                          {cand.interviewRating !== null ? (
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                              <Star
                                className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                                aria-hidden="true"
                              />
                              <span>{cand.interviewRating.toFixed(1)}/5</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <StageIndicator stage={cand.stage} />
                        </td>
                        <td className="px-4 py-3.5 align-top text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenScorecard(cand)}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                            >
                              <ClipboardCheck
                                className="h-3.5 w-3.5 text-[#0A2540]"
                                aria-hidden="true"
                              />
                              <span>Scorecard</span>
                            </button>
                            {nextStage && (
                              <button
                                type="button"
                                onClick={() => onQuickAdvanceStage(cand.id, nextStage)}
                                title={`Advance to ${nextStage}`}
                                className="inline-flex items-center gap-1 rounded border border-[#0D7A7B]/30 bg-teal-50/70 px-2 py-1.5 text-xs font-medium text-[#0D7A7B] hover:bg-teal-100/70 whitespace-nowrap"
                              >
                                <span>{nextStage}</span>
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </button>
                            )}
                            {canOffer && (
                              <button
                                type="button"
                                onClick={() => onOpenOfferLetter(cand)}
                                className="inline-flex items-center gap-1 rounded bg-[#0D7A7B] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#0A6364] whitespace-nowrap"
                              >
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Offer Letter</span>
                              </button>
                            )}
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
      ) : (
        /* Stage Board View */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {ALL_STAGES.map((stage) => {
            const stageCandidates = filtered.filter((c) => c.stage === stage);
            const nextStage = NEXT_STAGE_MAP[stage];
            return (
              <div
                key={stage}
                className="flex flex-col rounded-lg border border-[#DDE3EC] bg-[#F8FAFC]"
              >
                <div className="flex items-center justify-between border-b border-[#DDE3EC] bg-white px-3.5 py-2.5 rounded-t-lg">
                  <StageIndicator stage={stage} />
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {stageCandidates.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5 p-2.5">
                  {stageCandidates.length === 0 ? (
                    <div className="rounded border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400">
                      No candidates
                    </div>
                  ) : (
                    stageCandidates.map((cand) => (
                      <div
                        key={cand.id}
                        className="rounded-md border border-[#DDE3EC] bg-white p-3 transition-colors hover:border-slate-300"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[#0A2540]">
                              {cand.name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {cand.practice} · {cand.experienceYears}y
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#0D7A7B] tabular-nums shrink-0">
                            {cand.aiMatchScore}%
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                          <span>{cand.expectedCtcLpa.toFixed(1)} LPA</span>
                          <span>
                            {cand.interviewRating !== null
                              ? `Rating ${cand.interviewRating.toFixed(1)}/5`
                              : cand.noticePeriod}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenScorecard(cand)}
                            className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Scorecard
                          </button>
                          {nextStage && (
                            <button
                              type="button"
                              onClick={() => onQuickAdvanceStage(cand.id, nextStage)}
                              className="inline-flex items-center gap-1 rounded bg-[#0A2540] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#103254]"
                            >
                              <span>{nextStage}</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                          {(cand.stage === 'Offered' || cand.stage === 'Hired') && (
                            <button
                              type="button"
                              onClick={() => onOpenOfferLetter(cand)}
                              className="rounded bg-[#0D7A7B] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#0A6364]"
                            >
                              Offer
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

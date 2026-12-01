import { CheckCircle2, FileText, Star, X, XCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  ALL_STAGES,
  Candidate,
  JobRequisition,
  PipelineStage,
} from '../types/recruiting';
import { StageIndicator } from './StageIndicator';

interface ScorecardModalProps {
  candidate: Candidate;
  requisition?: JobRequisition;
  onClose: () => void;
  onSave: (
    candidateId: string,
    updates: {
      stage: PipelineStage;
      technicalRating: number;
      hrRating: number;
      interviewer: string;
      remarks: string;
      offeredCtcLpa?: number;
    }
  ) => void;
  onOpenOfferLetter: (candidate: Candidate) => void;
}

export function ScorecardModal({
  candidate,
  requisition,
  onClose,
  onSave,
  onOpenOfferLetter,
}: ScorecardModalProps) {
  const [stage, setStage] = useState<PipelineStage>(candidate.stage);
  const [technicalRating, setTechnicalRating] = useState<number>(
    candidate.scorecard?.technicalRating ?? 4
  );
  const [hrRating, setHrRating] = useState<number>(
    candidate.scorecard?.hrRating ?? 4
  );
  const [interviewer, setInterviewer] = useState<string>(
    candidate.scorecard?.interviewer ?? requisition?.hiringManager ?? 'Orane Panel'
  );
  const [remarks, setRemarks] = useState<string>(
    candidate.scorecard?.remarks ?? ''
  );
  const [offeredCtc, setOfferedCtc] = useState<string>(
    String(candidate.offeredCtcLpa ?? candidate.expectedCtcLpa)
  );
  const [error, setError] = useState<string | null>(null);

  const computedOverall = Number(((technicalRating + hrRating) / 2).toFixed(1));
  const showOfferCtcInput = stage === 'Offered' || stage === 'Hired';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedOfferCtc = Number(offeredCtc);
    if (showOfferCtcInput && (offeredCtc === '' || Number.isNaN(parsedOfferCtc) || parsedOfferCtc <= 0)) {
      setError('Offered CTC (LPA) must be greater than 0 when candidate is Offered or Hired.');
      return;
    }

    onSave(candidate.id, {
      stage,
      technicalRating,
      hrRating,
      interviewer: interviewer.trim() || 'Orane Panel',
      remarks: remarks.trim(),
      offeredCtcLpa: showOfferCtcInput ? parsedOfferCtc : candidate.offeredCtcLpa,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scorecard-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#DDE3EC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DDE3EC] bg-[#0A2540] px-6 py-4 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 id="scorecard-modal-title" className="truncate text-base font-semibold">
                {candidate.name}
              </h2>
              <span className="font-mono text-xs text-teal-200">{candidate.id}</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              {candidate.role} · {candidate.practice} · {candidate.experienceYears} yrs ·{' '}
              {candidate.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close scorecard modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          {/* Automated AI Skill-Match Breakdown */}
          <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#0A2540]">
                  Automated AI Skill-Match Breakdown
                </div>
                <div className="text-xs text-slate-500">
                  Evaluated against {candidate.requisitionId}
                  {requisition ? ` (Min ${requisition.minExperience}y · Max ${requisition.maxCtcBudget} LPA)` : ''}
                </div>
              </div>
              <div className="font-mono text-xl font-bold text-[#0D7A7B] tabular-nums">
                {candidate.aiMatchScore}% Fit
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
              <div className="rounded border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">Skill Overlap</div>
                <div className="mt-0.5 font-mono font-semibold text-[#0A2540]">
                  {candidate.matchBreakdown.skillScore} / 60
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">Experience Fit</div>
                <div className="mt-0.5 font-mono font-semibold text-[#0A2540]">
                  {candidate.matchBreakdown.experienceScore} / 25
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-white px-3 py-2">
                <div className="text-slate-500">CTC Budget Fit</div>
                <div className="mt-0.5 font-mono font-semibold text-[#0A2540]">
                  {candidate.matchBreakdown.budgetScore} / 15
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-xs">
              {candidate.matchBreakdown.matchedSkills.length > 0 && (
                <div className="flex items-start gap-1.5 text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Matched skills: {candidate.matchBreakdown.matchedSkills.join(', ')}
                  </span>
                </div>
              )}
              {candidate.matchBreakdown.missingSkills.length > 0 && (
                <div className="flex items-start gap-1.5 text-slate-600">
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>
                    Gaps vs. Req: {candidate.matchBreakdown.missingSkills.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Stage Progression */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Pipeline Stage Advancement
              </label>
              <StageIndicator stage={stage} />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {ALL_STAGES.map((st) => {
                const active = stage === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStage(st)}
                    className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#0D7A7B] bg-[#0D7A7B] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {showOfferCtcInput && (
            <div className="rounded-md border border-[#0D7A7B]/30 bg-teal-50/50 p-3.5">
              <label
                htmlFor="scorecard-offered-ctc"
                className="block text-xs font-semibold text-[#0A2540]"
              >
                Approved Offer CTC (LPA)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <input
                  id="scorecard-offered-ctc"
                  type="number"
                  step="0.5"
                  min="1"
                  value={offeredCtc}
                  onChange={(e) => setOfferedCtc(e.target.value)}
                  className="w-36 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm font-semibold text-[#0A2540] tabular-nums focus:border-[#0D7A7B] focus:outline-none"
                />
                <span className="text-xs text-slate-600 tabular-nums">
                  Candidate expected: {candidate.expectedCtcLpa.toFixed(1)} LPA
                  {requisition ? ` · Req cap: ${requisition.maxCtcBudget} LPA` : ''}
                </span>
              </div>
            </div>
          )}

          {/* Interview Scorecard Ratings (1-5) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-slate-700">
                Technical / SAP Functional Rating (1–5)
              </span>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTechnicalRating(val)}
                    className={`inline-flex h-9 w-10 items-center justify-center gap-1 rounded-md border font-mono text-xs font-semibold transition-colors ${
                      technicalRating === val
                        ? 'border-[#0A2540] bg-[#0A2540] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{val}</span>
                    <Star
                      className={`h-3 w-3 ${
                        val <= technicalRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700">
                HR &amp; Consulting Fit Rating (1–5)
              </span>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setHrRating(val)}
                    className={`inline-flex h-9 w-10 items-center justify-center gap-1 rounded-md border font-mono text-xs font-semibold transition-colors ${
                      hrRating === val
                        ? 'border-[#0A2540] bg-[#0A2540] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{val}</span>
                    <Star
                      className={`h-3 w-3 ${
                        val <= hrRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="scorecard-interviewer"
                className="block text-xs font-semibold text-slate-700"
              >
                Panel Interviewer
              </label>
              <input
                id="scorecard-interviewer"
                type="text"
                value={interviewer}
                onChange={(e) => setInterviewer(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <div className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Composite Interview Score
                </span>
                <span className="font-mono text-sm font-bold text-[#0A2540] tabular-nums">
                  {computedOverall.toFixed(1)} / 5.0
                </span>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="scorecard-remarks"
              className="block text-xs font-semibold text-slate-700"
            >
              Interview Remarks &amp; Evaluation Notes
            </label>
            <textarea
              id="scorecard-remarks"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Summarize SAP project depth, client communication, and recommendation..."
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div>
              {(candidate.stage === 'Offered' || candidate.stage === 'Hired') && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOfferLetter(candidate);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#0D7A7B] bg-white px-3.5 py-2 text-xs font-semibold text-[#0D7A7B] hover:bg-teal-50"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Offer Letter</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#0D7A7B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A6364]"
              >
                Save Scorecard &amp; Stage
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

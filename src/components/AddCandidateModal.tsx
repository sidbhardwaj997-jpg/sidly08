import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { Candidate, JobRequisition, NoticePeriod } from '../types/recruiting';
import { calculateSkillMatch } from '../utils/scoring';

interface AddCandidateModalProps {
  requisitions: JobRequisition[];
  defaultRequisitionId?: string;
  existingCount: number;
  onClose: () => void;
  onAdd: (candidate: Candidate) => void;
}

const NOTICE_OPTIONS: NoticePeriod[] = [
  'Immediate',
  '15 Days',
  '30 Days',
  '60 Days',
  '90 Days',
];

export function AddCandidateModal({
  requisitions,
  defaultRequisitionId,
  existingCount,
  onClose,
  onAdd,
}: AddCandidateModalProps) {
  const initialReqId =
    defaultRequisitionId && requisitions.some((r) => r.id === defaultRequisitionId)
      ? defaultRequisitionId
      : requisitions[0]?.id ?? '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Bengaluru');
  const [requisitionId, setRequisitionId] = useState(initialReqId);
  const [skillsInput, setSkillsInput] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [expectedCtcLpa, setExpectedCtcLpa] = useState('18');
  const [noticePeriod, setNoticePeriod] = useState<NoticePeriod>('30 Days');
  const [errors, setErrors] = useState<string[]>([]);

  const selectedReq = useMemo(
    () => requisitions.find((r) => r.id === requisitionId) ?? requisitions[0],
    [requisitions, requisitionId]
  );

  const parsedSkills = useMemo(
    () =>
      skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [skillsInput]
  );

  const expNum = Number(experienceYears);
  const ctcNum = Number(expectedCtcLpa);

  const liveMatchPreview = useMemo(() => {
    if (!selectedReq) return null;
    const safeExp = Number.isNaN(expNum) || expNum < 0 ? 0 : expNum;
    const safeCtc = Number.isNaN(ctcNum) || ctcNum < 0 ? 0 : ctcNum;
    return calculateSkillMatch(
      {
        skills: parsedSkills,
        experienceYears: safeExp,
        expectedCtcLpa: safeCtc,
      },
      selectedReq
    );
  }, [selectedReq, parsedSkills, expNum, ctcNum]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];

    const trimmedName = name.trim();
    if (!trimmedName) {
      validationErrors.push('Candidate Name is required.');
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      validationErrors.push('Please provide a valid email address.');
    }

    if (!selectedReq) {
      validationErrors.push('Please select a target Job Requisition.');
    }

    if (parsedSkills.length === 0) {
      validationErrors.push('Please enter at least one SAP skill.');
    }

    if (experienceYears === '' || Number.isNaN(expNum) || expNum < 0) {
      validationErrors.push('Years of Experience cannot be negative.');
    }

    if (expectedCtcLpa === '' || Number.isNaN(ctcNum) || ctcNum < 0) {
      validationErrors.push('Expected CTC (LPA) cannot be negative.');
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    const matchBreakdown = calculateSkillMatch(
      {
        skills: parsedSkills,
        experienceYears: expNum,
        expectedCtcLpa: ctcNum,
      },
      selectedReq
    );

    const today = new Date().toISOString().slice(0, 10);
    const nextIdNum = 1001 + existingCount;

    const newCandidate: Candidate = {
      id: `CAN-${nextIdNum}`,
      name: trimmedName,
      email:
        trimmedEmail ||
        `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@consultmail.in`,
      location: location.trim() || 'Bengaluru',
      requisitionId: selectedReq.id,
      role: selectedReq.role,
      practice: selectedReq.practice,
      skills: parsedSkills,
      experienceYears: expNum,
      expectedCtcLpa: ctcNum,
      noticePeriod,
      aiMatchScore: matchBreakdown.totalScore,
      matchBreakdown,
      interviewRating: null,
      stage: 'Applied',
      appliedDate: today,
      daysInPipeline: 1,
    };

    onAdd(newCandidate);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-candidate-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#DDE3EC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DDE3EC] bg-[#0A2540] px-6 py-4 text-white">
          <div>
            <h2 id="add-candidate-title" className="text-base font-semibold">
              Add Candidate Application
            </h2>
            <p className="text-xs text-teal-200/90">
              Validated entry with automated AI skill-match scoring against the linked requisition
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          {errors.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <div className="font-semibold">Application validation blocked submission:</div>
                <ul className="mt-1 list-disc pl-4 space-y-0.5">
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cand-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Candidate Full Name *
              </label>
              <input
                id="cand-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rakesh Narayanan"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cand-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="cand-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rakesh.narayanan@example.in"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cand-req"
                className="block text-xs font-semibold text-slate-700"
              >
                Linked Job Requisition *
              </label>
              <select
                id="cand-req"
                value={requisitionId}
                onChange={(e) => setRequisitionId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              >
                {requisitions.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.id} · {req.role} ({req.practice} · Min {req.minExperience}y · Max {req.maxCtcBudget} LPA)
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cand-skills"
                className="block text-xs font-semibold text-slate-700"
              >
                Candidate SAP &amp; Technical Skills (comma-separated) *
              </label>
              <input
                id="cand-skills"
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder={
                  selectedReq
                    ? `Target skills: ${selectedReq.skills.slice(0, 4).join(', ')}`
                    : 'e.g. SAP FICO, S/4HANA Finance, General Ledger'
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cand-exp"
                className="block text-xs font-semibold text-slate-700"
              >
                Years of Experience *
              </label>
              <input
                id="cand-exp"
                type="number"
                step="0.5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cand-ctc"
                className="block text-xs font-semibold text-slate-700"
              >
                Expected CTC (LPA) *
              </label>
              <input
                id="cand-ctc"
                type="number"
                step="0.5"
                value={expectedCtcLpa}
                onChange={(e) => setExpectedCtcLpa(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cand-notice"
                className="block text-xs font-semibold text-slate-700"
              >
                Notice Period
              </label>
              <select
                id="cand-notice"
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value as NoticePeriod)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              >
                {NOTICE_OPTIONS.map((np) => (
                  <option key={np} value={np}>
                    {np}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cand-location"
                className="block text-xs font-semibold text-slate-700"
              >
                Current City
              </label>
              <input
                id="cand-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>
          </div>

          {/* Live Automated AI Skill-Match Preview */}
          {selectedReq && liveMatchPreview && (
            <div className="rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#0A2540]">
                    Automated AI Skill-Match Preview
                  </div>
                  <div className="text-xs text-slate-500">
                    Calculated against {selectedReq.id} ({selectedReq.practice})
                  </div>
                </div>
                <div className="font-mono text-xl font-bold text-[#0D7A7B] tabular-nums">
                  {liveMatchPreview.totalScore}%
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5">
                  <span className="text-slate-500">Skills:</span>{' '}
                  <strong className="font-mono text-[#0A2540]">
                    {liveMatchPreview.skillScore}/60
                  </strong>
                </div>
                <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5">
                  <span className="text-slate-500">Experience:</span>{' '}
                  <strong className="font-mono text-[#0A2540]">
                    {liveMatchPreview.experienceScore}/25
                  </strong>
                </div>
                <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5">
                  <span className="text-slate-500">Budget Fit:</span>{' '}
                  <strong className="font-mono text-[#0A2540]">
                    {liveMatchPreview.budgetScore}/15
                  </strong>
                </div>
              </div>

              {liveMatchPreview.matchedSkills.length > 0 && (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Matched: {liveMatchPreview.matchedSkills.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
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
              Submit Candidate Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

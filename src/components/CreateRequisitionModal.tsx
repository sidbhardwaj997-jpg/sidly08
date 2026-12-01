import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { JobRequisition } from '../types/recruiting';

interface CreateRequisitionModalProps {
  existingCount: number;
  onClose: () => void;
  onCreate: (requisition: JobRequisition) => void;
}

const PRACTICE_OPTIONS = [
  'SAP FICO',
  'SuccessFactors',
  'S/4HANA MM',
  'SD',
  'ABAP',
  'BTP',
  'SAP EWM',
  'SAP BASIS',
];

const LOCATION_OPTIONS = [
  'Bengaluru',
  'Gurugram',
  'Pune',
  'Hyderabad',
  'Noida',
  'Mumbai',
  'Chennai',
];

export function CreateRequisitionModal({
  existingCount,
  onClose,
  onCreate,
}: CreateRequisitionModalProps) {
  const [role, setRole] = useState('');
  const [practice, setPractice] = useState('SAP FICO');
  const [skillsInput, setSkillsInput] = useState('');
  const [minExperience, setMinExperience] = useState('4');
  const [maxCtcBudget, setMaxCtcBudget] = useState('22');
  const [openSlots, setOpenSlots] = useState('2');
  const [location, setLocation] = useState('Bengaluru');
  const [hiringManager, setHiringManager] = useState('Rajeshwar Iyer');
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];

    const trimmedRole = role.trim();
    const trimmedPractice = practice.trim();
    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const expNum = Number(minExperience);
    const ctcNum = Number(maxCtcBudget);
    const slotsNum = Number(openSlots);

    if (!trimmedRole) {
      validationErrors.push('Role title is required.');
    }
    if (!trimmedPractice) {
      validationErrors.push('SAP Practice is required.');
    }
    if (parsedSkills.length === 0) {
      validationErrors.push('Please specify at least one required SAP skill.');
    }
    if (minExperience === '' || Number.isNaN(expNum) || expNum < 0) {
      validationErrors.push('Minimum Experience cannot be negative.');
    }
    if (maxCtcBudget === '' || Number.isNaN(ctcNum) || ctcNum <= 0) {
      validationErrors.push('Max CTC Budget must be greater than 0 LPA.');
    }
    if (
      openSlots === '' ||
      Number.isNaN(slotsNum) ||
      !Number.isInteger(slotsNum) ||
      slotsNum < 1
    ) {
      validationErrors.push('Open Slots must be a whole number of at least 1.');
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    const nextNumber = 101 + existingCount;
    const today = new Date().toISOString().slice(0, 10);

    const newReq: JobRequisition = {
      id: `REQ-2026-${nextNumber}`,
      role: trimmedRole,
      practice: trimmedPractice,
      skills: parsedSkills,
      minExperience: expNum,
      maxCtcBudget: ctcNum,
      openSlots: slotsNum,
      location,
      hiringManager: hiringManager.trim() || 'Orane Practice Lead',
      createdDate: today,
      status: 'Open',
    };

    onCreate(newReq);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-req-title"
    >
      <div className="w-full max-w-xl rounded-lg border border-[#DDE3EC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DDE3EC] bg-[#0A2540] px-6 py-4 text-white rounded-t-lg">
          <div>
            <h2 id="create-req-title" className="text-base font-semibold">
              Create SAP Job Requisition
            </h2>
            <p className="text-xs text-teal-200/90">
              Define practice requirements, skill criteria, and approved CTC budget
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errors.length > 0 && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <div className="font-semibold">Please fix the following errors:</div>
              <ul className="mt-1 list-disc pl-4 space-y-0.5">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="req-role"
                className="block text-xs font-semibold text-slate-700"
              >
                Role Title *
              </label>
              <input
                id="req-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior SAP S/4HANA EWM Consultant"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-practice"
                className="block text-xs font-semibold text-slate-700"
              >
                SAP Practice *
              </label>
              <select
                id="req-practice"
                value={practice}
                onChange={(e) => setPractice(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              >
                {PRACTICE_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="req-location"
                className="block text-xs font-semibold text-slate-700"
              >
                Delivery Location
              </label>
              <select
                id="req-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              >
                {LOCATION_OPTIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="req-skills"
                className="block text-xs font-semibold text-slate-700"
              >
                Required Skills (comma-separated) *
              </label>
              <input
                id="req-skills"
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="e.g. SAP FICO, S/4HANA Finance, Asset Accounting, GST India"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-min-exp"
                className="block text-xs font-semibold text-slate-700"
              >
                Min Experience (Years) *
              </label>
              <input
                id="req-min-exp"
                type="number"
                step="0.5"
                min="0"
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-max-ctc"
                className="block text-xs font-semibold text-slate-700"
              >
                Max CTC Budget (LPA) *
              </label>
              <input
                id="req-max-ctc"
                type="number"
                step="0.5"
                min="1"
                value={maxCtcBudget}
                onChange={(e) => setMaxCtcBudget(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-slots"
                className="block text-xs font-semibold text-slate-700"
              >
                Open Slots *
              </label>
              <input
                id="req-slots"
                type="number"
                min="1"
                step="1"
                value={openSlots}
                onChange={(e) => setOpenSlots(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-manager"
                className="block text-xs font-semibold text-slate-700"
              >
                Hiring Manager
              </label>
              <input
                id="req-manager"
                type="text"
                value={hiringManager}
                onChange={(e) => setHiringManager(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7A7B] focus:outline-none"
              />
            </div>
          </div>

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
              Publish Requisition
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

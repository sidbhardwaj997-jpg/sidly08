import { Download, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { Candidate, JobRequisition } from '../types/recruiting';

interface OfferLetterModalProps {
  candidate: Candidate;
  requisition?: JobRequisition;
  onClose: () => void;
  onUpdateJoiningDate: (candidateId: string, joiningDate: string) => void;
}

function getDefaultJoiningDate(noticePeriod: Candidate['noticePeriod']): string {
  const base = new Date('2026-12-01T00:00:00');
  const daysToAdd =
    noticePeriod === 'Immediate'
      ? 10
      : noticePeriod === '15 Days'
        ? 20
        : noticePeriod === '30 Days'
          ? 35
          : noticePeriod === '60 Days'
            ? 62
            : 90;
  base.setDate(base.getDate() + daysToAdd);
  return base.toISOString().slice(0, 10);
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function OfferLetterModal({
  candidate,
  requisition,
  onClose,
  onUpdateJoiningDate,
}: OfferLetterModalProps) {
  const [joiningDate, setJoiningDate] = useState(
    candidate.joiningDate ?? getDefaultJoiningDate(candidate.noticePeriod)
  );

  const annualCtcLpa = candidate.offeredCtcLpa ?? candidate.expectedCtcLpa;
  const annualCtcInr = Math.round(annualCtcLpa * 100000);

  const basicAnnual = Math.round(annualCtcInr * 0.4);
  const hraAnnual = Math.round(annualCtcInr * 0.2);
  const specialAllowanceAnnual = Math.round(annualCtcInr * 0.25);
  const pfGratuityAnnual = Math.round(annualCtcInr * 0.08);
  const variableBonusAnnual =
    annualCtcInr -
    (basicAnnual + hraAnnual + specialAllowanceAnnual + pfGratuityAnnual);

  const rows = [
    { label: 'Basic Salary (40%)', annual: basicAnnual },
    { label: 'House Rent Allowance — HRA (20%)', annual: hraAnnual },
    { label: 'Special & Flexible Allowance (25%)', annual: specialAllowanceAnnual },
    { label: 'Employer PF & Gratuity Contribution (8%)', annual: pfGratuityAnnual },
    { label: 'Annual Performance Variable Bonus (7%)', annual: variableBonusAnnual },
  ];

  const handleDateChange = (nextDate: string) => {
    setJoiningDate(nextDate);
    onUpdateJoiningDate(candidate.id, nextDate);
  };

  const handleDownloadText = () => {
    const lines = [
      'ORANE CONSULTING PRIVATE LIMITED',
      'Official Employment Offer Letter (Simulated Prototype)',
      '------------------------------------------------------------',
      `Offer Reference: OC-SAP-${candidate.id}`,
      `Issue Date: 2026-12-01`,
      `Candidate Name: ${candidate.name}`,
      `Email: ${candidate.email}`,
      `Designation: ${candidate.role}`,
      `SAP Practice: ${candidate.practice}`,
      `Requisition ID: ${candidate.requisitionId}`,
      `Base Location: ${requisition?.location ?? candidate.location}`,
      `Proposed Date of Joining: ${joiningDate}`,
      '',
      `COMPENSATION BREAKDOWN (Total Annual CTC: INR ${annualCtcLpa.toFixed(2)} LPA)`,
      ...rows.map(
        (r) =>
          `- ${r.label}: ${formatInr(r.annual)} / yr (${formatInr(Math.round(r.annual / 12))} / mo)`
      ),
      `Total Cost to Company (CTC): ${formatInr(annualCtcInr)} / yr`,
      '',
      `Reporting Manager: ${requisition?.hiringManager ?? 'SAP Practice Head'}`,
      'Authorized Signatory: Talent Acquisition Lead, Orane Consulting',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Orane-Offer-Letter-${candidate.name.replace(/\s+/g, '-')}.txt`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-letter-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#DDE3EC] bg-white shadow-xl">
        {/* Non-printable action bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#DDE3EC] bg-[#0A2540] px-6 py-3.5 text-white">
          <div>
            <h2 id="offer-letter-title" className="text-sm font-semibold">
              One-Click Offer Letter Generator
            </h2>
            <p className="text-xs text-teal-200/90">
              {candidate.name} · {candidate.practice} ({candidate.stage})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadText}
              className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Summary</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded bg-[#0D7A7B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A6364]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close offer letter modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Offer Letter Document */}
        <div id="offer-letter-printable" className="p-8 space-y-6 text-slate-800">
          {/* Letterhead */}
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#0A2540] pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="text-xl font-bold tracking-tight text-[#0A2540]">
                Orane Consulting Private Limited
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#0D7A7B]">
                SAP Gold Partner · Enterprise Consulting &amp; HXM Delivery
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Tower B, DLF Cyber City · Gurugram / Bengaluru Delivery Centers
              </div>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-600 tabular-nums">
              <div>
                Ref: <span className="font-mono font-semibold text-[#0A2540]">OC-SAP-{candidate.id}</span>
              </div>
              <div className="mt-0.5">Date: December 1, 2026</div>
            </div>
          </div>

          {/* Candidate & Role Metadata */}
          <div className="grid grid-cols-1 gap-4 rounded-md border border-[#DDE3EC] bg-[#F8FAFC] p-4 sm:grid-cols-2 text-xs">
            <div className="space-y-1.5">
              <div>
                <span className="text-slate-500">Candidate Name:</span>{' '}
                <strong className="text-[#0A2540]">{candidate.name}</strong>
              </div>
              <div>
                <span className="text-slate-500">Email:</span>{' '}
                <span className="text-slate-800">{candidate.email}</span>
              </div>
              <div>
                <span className="text-slate-500">Offered Role:</span>{' '}
                <strong className="text-[#0A2540]">{candidate.role}</strong>
              </div>
              <div>
                <span className="text-slate-500">Practice &amp; Req ID:</span>{' '}
                <span className="font-mono text-slate-800">
                  {candidate.practice} ({candidate.requisitionId})
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div>
                <span className="text-slate-500">Base Location:</span>{' '}
                <strong className="text-[#0A2540]">
                  {requisition?.location ?? candidate.location}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Reporting Practice Lead:</span>{' '}
                <span className="text-slate-800">
                  {requisition?.hiringManager ?? 'Practice Lead'}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <label
                  htmlFor="offer-joining-date"
                  className="text-slate-500 whitespace-nowrap"
                >
                  Date of Joining:
                </label>
                <input
                  id="offer-joining-date"
                  type="date"
                  value={joiningDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-semibold text-[#0A2540] focus:border-[#0D7A7B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <p>Dear {candidate.name},</p>
            <p className="mt-2">
              Following our technical and leadership evaluations, we are pleased to extend an offer of employment with{' '}
              <strong className="text-[#0A2540]">Orane Consulting Private Limited</strong> for the position of{' '}
              <strong className="text-[#0A2540]">{candidate.role}</strong> in our{' '}
              <strong>{candidate.practice}</strong> practice. Your onboarding is scheduled for{' '}
              <strong className="font-mono text-[#0D7A7B]">{joiningDate}</strong> at our{' '}
              {requisition?.location ?? candidate.location} delivery center.
            </p>
          </div>

          {/* CTC Breakdown Table */}
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#0A2540]">
                Compensation &amp; Annual CTC Structure
              </h3>
              <span className="font-mono text-xs font-semibold text-[#0D7A7B] tabular-nums">
                Total CTC: {annualCtcLpa.toFixed(2)} LPA ({formatInr(annualCtcInr)})
              </span>
            </div>

            <div className="overflow-hidden rounded-md border border-[#DDE3EC]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDE3EC] bg-[#F8FAFC] font-semibold text-slate-600">
                    <th className="px-4 py-2.5">Compensation Component</th>
                    <th className="px-4 py-2.5 text-right">Monthly (INR)</th>
                    <th className="px-4 py-2.5 text-right">Annual (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {rows.map((row) => (
                    <tr key={row.label}>
                      <td className="px-4 py-2.5 text-slate-700">{row.label}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700 tabular-nums">
                        {formatInr(Math.round(row.annual / 12))}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                        {formatInr(row.annual)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#0A2540]/20 bg-[#F8FAFC] font-semibold text-[#0A2540]">
                    <td className="px-4 py-3">Total Cost to Company (CTC)</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {formatInr(Math.round(annualCtcInr / 12))}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#0D7A7B] tabular-nums">
                      {formatInr(annualCtcInr)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:flex-row sm:items-end">
            <div>
              <div className="font-semibold text-[#0A2540]">
                Talent Acquisition &amp; SAP Practice Operations
              </div>
              <div>Orane Consulting Private Limited</div>
            </div>
            <div className="text-left sm:text-right">
              <div>Candidate Acceptance Signature: ______________________</div>
              <div className="mt-1 text-[11px] text-slate-400">
                Simulated offer document for prototype demonstration
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Menu, Plus, UserPlus } from 'lucide-react';
import { NavSection } from './Sidebar';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileNav: () => void;
  onOpenNewRequisition: () => void;
  onOpenAddCandidate: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Executive Overview',
  requisitions: 'Job Requisitions',
  candidates: 'Candidate Pipeline',
  reports: 'Business Reports',
};

export function TopBar({
  activeSection,
  onOpenMobileNav,
  onOpenNewRequisition,
  onOpenAddCandidate,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#DDE3EC] bg-white px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-500 sm:inline whitespace-nowrap">
            Orane Consulting
          </span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
            /
          </span>
          <span className="hidden text-slate-500 md:inline whitespace-nowrap">
            Recruiting Management
          </span>
          <span className="hidden text-slate-300 md:inline" aria-hidden="true">
            /
          </span>
          <span className="truncate font-semibold text-[#0A2540]">
            {SECTION_LABELS[activeSection]}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenAddCandidate}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#0A2540]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A7B] whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Candidate</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewRequisition}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0D7A7B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A6364] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A7B] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Requisition</span>
        </button>
      </div>
    </header>
  );
}

import {
  BarChart3,
  Briefcase,
  LayoutDashboard,
  Users,
  X,
} from 'lucide-react';

export type NavSection = 'overview' | 'requisitions' | 'candidates' | 'reports';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  requisitionCount: number;
  candidateCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  requisitionCount,
  candidateCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: {
    id: NavSection;
    label: string;
    Icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    {
      id: 'requisitions',
      label: 'Job Requisitions',
      Icon: Briefcase,
      count: requisitionCount,
    },
    {
      id: 'candidates',
      label: 'Candidate Pipeline',
      Icon: Users,
      count: candidateCount,
    },
    { id: 'reports', label: 'Business Reports', Icon: BarChart3 },
  ];

  const handleNav = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[252px] flex-col bg-[#0A2540] text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <div className="text-base font-semibold tracking-tight text-white whitespace-nowrap">
              Orane Consulting
            </div>
            <div className="text-xs text-teal-300/90 whitespace-nowrap">
              SuccessFactors Recruiting
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main Navigation">
          {navItems.map(({ id, label, Icon, count }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0D7A7B] text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-teal-100' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <div className="text-xs font-medium text-slate-200">
            SAP Practice Recruiting Hub
          </div>
          <div className="mt-1 text-xs text-slate-400">
            India Delivery Centers · FY 2026
          </div>
        </div>
      </aside>
    </>
  );
}

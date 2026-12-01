import { useState } from 'react';
import { AddCandidateModal } from './components/AddCandidateModal';
import { CandidatesView } from './components/CandidatesView';
import { CreateRequisitionModal } from './components/CreateRequisitionModal';
import { OfferLetterModal } from './components/OfferLetterModal';
import { OverviewView } from './components/OverviewView';
import { ReportsView } from './components/ReportsView';
import { RequisitionsView } from './components/RequisitionsView';
import { ScorecardModal } from './components/ScorecardModal';
import { NavSection, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { buildInitialCandidates, INITIAL_REQUISITIONS } from './data/syntheticData';
import { Candidate, JobRequisition, PipelineStage } from './types/recruiting';

export default function App() {
  const [requisitions, setRequisitions] = useState<JobRequisition[]>(INITIAL_REQUISITIONS);
  const [candidates, setCandidates] = useState<Candidate[]>(() =>
    buildInitialCandidates(INITIAL_REQUISITIONS)
  );

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedReqFilter, setSelectedReqFilter] = useState<string>('ALL');

  const [showCreateReqModal, setShowCreateReqModal] = useState(false);
  const [showAddCandidateModal, setShowAddCandidateModal] = useState(false);
  const [defaultReqForCandidate, setDefaultReqForCandidate] = useState<string | undefined>(
    undefined
  );
  const [scorecardCandidateId, setScorecardCandidateId] = useState<string | null>(null);
  const [offerCandidateId, setOfferCandidateId] = useState<string | null>(null);

  const handleCreateRequisition = (newReq: JobRequisition) => {
    setRequisitions((prev) => [newReq, ...prev]);
    setShowCreateReqModal(false);
    setActiveSection('requisitions');
  };

  const handleAddCandidate = (newCandidate: Candidate) => {
    setCandidates((prev) => [newCandidate, ...prev]);
    setShowAddCandidateModal(false);
    setDefaultReqForCandidate(undefined);
    setActiveSection('candidates');
  };

  const handleQuickAdvanceStage = (candidateId: string, nextStage: PipelineStage) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const needsOfferCtc =
          (nextStage === 'Offered' || nextStage === 'Hired') &&
          c.offeredCtcLpa === undefined;
        return {
          ...c,
          stage: nextStage,
          offeredCtcLpa: needsOfferCtc ? c.expectedCtcLpa : c.offeredCtcLpa,
        };
      })
    );
  };

  const handleSaveScorecard = (
    candidateId: string,
    updates: {
      stage: PipelineStage;
      technicalRating: number;
      hrRating: number;
      interviewer: string;
      remarks: string;
      offeredCtcLpa?: number;
    }
  ) => {
    const overallRating = Number(
      ((updates.technicalRating + updates.hrRating) / 2).toFixed(1)
    );
    const today = new Date().toISOString().slice(0, 10);

    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              stage: updates.stage,
              interviewRating: overallRating,
              offeredCtcLpa: updates.offeredCtcLpa ?? c.offeredCtcLpa,
              scorecard: {
                technicalRating: updates.technicalRating,
                hrRating: updates.hrRating,
                overallRating,
                interviewer: updates.interviewer,
                remarks: updates.remarks,
                updatedAt: today,
              },
            }
          : c
      )
    );
    setScorecardCandidateId(null);
  };

  const handleUpdateJoiningDate = (candidateId: string, joiningDate: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, joiningDate } : c))
    );
  };

  const scorecardCandidate = scorecardCandidateId
    ? candidates.find((c) => c.id === scorecardCandidateId) ?? null
    : null;
  const offerCandidate = offerCandidateId
    ? candidates.find((c) => c.id === offerCandidateId) ?? null
    : null;

  return (
    <div className="flex min-h-screen bg-[#F4F6F9] text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        requisitionCount={requisitions.length}
        candidateCount={candidates.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenNewRequisition={() => setShowCreateReqModal(true)}
          onOpenAddCandidate={() => {
            setDefaultReqForCandidate(
              selectedReqFilter !== 'ALL' ? selectedReqFilter : undefined
            );
            setShowAddCandidateModal(true);
          }}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
          {activeSection === 'overview' && (
            <OverviewView
              requisitions={requisitions}
              candidates={candidates}
              onNavigate={setActiveSection}
              onOpenScorecard={(c) => setScorecardCandidateId(c.id)}
              onOpenOfferLetter={(c) => setOfferCandidateId(c.id)}
              onSelectRequisitionFilter={setSelectedReqFilter}
            />
          )}

          {activeSection === 'requisitions' && (
            <RequisitionsView
              requisitions={requisitions}
              candidates={candidates}
              onOpenNewRequisition={() => setShowCreateReqModal(true)}
              onAddCandidateForReq={(reqId) => {
                setDefaultReqForCandidate(reqId);
                setShowAddCandidateModal(true);
              }}
              onViewCandidatesForReq={(reqId) => {
                setSelectedReqFilter(reqId);
                setActiveSection('candidates');
              }}
            />
          )}

          {activeSection === 'candidates' && (
            <CandidatesView
              candidates={candidates}
              requisitions={requisitions}
              selectedReqFilter={selectedReqFilter}
              onChangeReqFilter={setSelectedReqFilter}
              onOpenAddCandidate={() => {
                setDefaultReqForCandidate(
                  selectedReqFilter !== 'ALL' ? selectedReqFilter : undefined
                );
                setShowAddCandidateModal(true);
              }}
              onOpenScorecard={(c) => setScorecardCandidateId(c.id)}
              onOpenOfferLetter={(c) => setOfferCandidateId(c.id)}
              onQuickAdvanceStage={handleQuickAdvanceStage}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView requisitions={requisitions} candidates={candidates} />
          )}
        </main>

        <footer className="no-print border-t border-[#DDE3EC] bg-white px-6 py-3.5 text-center text-xs text-slate-500">
          Simulated educational prototype using synthetic data; not affiliated with live SAP SuccessFactors.
        </footer>
      </div>

      {showCreateReqModal && (
        <CreateRequisitionModal
          existingCount={requisitions.length}
          onClose={() => setShowCreateReqModal(false)}
          onCreate={handleCreateRequisition}
        />
      )}

      {showAddCandidateModal && (
        <AddCandidateModal
          requisitions={requisitions}
          defaultRequisitionId={defaultReqForCandidate}
          existingCount={candidates.length}
          onClose={() => {
            setShowAddCandidateModal(false);
            setDefaultReqForCandidate(undefined);
          }}
          onAdd={handleAddCandidate}
        />
      )}

      {scorecardCandidate && (
        <ScorecardModal
          candidate={scorecardCandidate}
          requisition={requisitions.find(
            (r) => r.id === scorecardCandidate.requisitionId
          )}
          onClose={() => setScorecardCandidateId(null)}
          onSave={handleSaveScorecard}
          onOpenOfferLetter={(c) => setOfferCandidateId(c.id)}
        />
      )}

      {offerCandidate && (
        <OfferLetterModal
          candidate={offerCandidate}
          requisition={requisitions.find(
            (r) => r.id === offerCandidate.requisitionId
          )}
          onClose={() => setOfferCandidateId(null)}
          onUpdateJoiningDate={handleUpdateJoiningDate}
        />
      )}
    </div>
  );
}

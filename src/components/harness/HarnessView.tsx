import React from 'react';
import { HarnessSubSection } from '../../types';
import { HarnessOverview } from './HarnessOverview';
import { HarnessDoctrine } from './HarnessDoctrine';
import { HarnessLifecycle } from './HarnessLifecycle';
import { HarnessRoles } from './HarnessRoles';
import { HarnessVerification } from './HarnessVerification';
import { HarnessUIHarness } from './HarnessUIHarness';
import { HarnessExplorer } from './HarnessExplorer';
import { HarnessTools } from './HarnessTools';
import { HarnessHealth } from './HarnessHealth';
import { HarnessExport } from './HarnessExport';

interface HarnessViewProps {
  activeSubSection: HarnessSubSection;
  onSelectSubSection: (sub: HarnessSubSection) => void;
  onShowToast: (msg: string) => void;
}

export const HarnessView: React.FC<HarnessViewProps> = ({
  activeSubSection,
  onSelectSubSection,
  onShowToast,
}) => {
  const tabs: { id: HarnessSubSection; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'doctrine', label: 'Doctrine' },
    { id: 'lifecycle', label: 'Lifecycle' },
    { id: 'roles', label: 'Roles' },
    { id: 'verification', label: 'Verification' },
    { id: 'ui-harness', label: 'UI Harness' },
    { id: 'explorer', label: 'Explorer' },
    { id: 'tools', label: 'Tools' },
    { id: 'health', label: 'Health' },
    { id: 'export', label: 'Export' },
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full pb-12">
      {/* Subsystem Navigation Bar */}
      <div className="border-b border-neutral-800 pb-2">
        <div role="tablist" aria-label="Harness sections" className="flex items-center gap-1 overflow-x-auto text-xs font-mono py-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubSection === tab.id}
              onClick={() => onSelectSubSection(tab.id)}
              className={`px-3 py-1.5 whitespace-nowrap transition-colors rounded-none ${
                activeSubSection === tab.id
                  ? 'bg-neutral-800 text-white font-medium'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Render Current Sub-Section */}
      {activeSubSection === 'overview' && (
        <HarnessOverview onNavigateSub={onSelectSubSection} />
      )}
      {activeSubSection === 'doctrine' && <HarnessDoctrine />}
      {activeSubSection === 'lifecycle' && <HarnessLifecycle />}
      {activeSubSection === 'roles' && <HarnessRoles />}
      {activeSubSection === 'verification' && <HarnessVerification />}
      {activeSubSection === 'ui-harness' && <HarnessUIHarness />}
      {activeSubSection === 'explorer' && <HarnessExplorer onShowToast={onShowToast} />}
      {activeSubSection === 'tools' && <HarnessTools onShowToast={onShowToast} />}
      {activeSubSection === 'health' && <HarnessHealth />}
      {activeSubSection === 'export' && <HarnessExport onShowToast={onShowToast} />}
    </div>
  );
};

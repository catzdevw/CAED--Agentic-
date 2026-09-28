/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  NavigationSection,
  HarnessSubSection,
  AgentSubSection,
  KnowledgeSubSection,
  LabSubSection,
  MemorySubSection,
  Project,
  ActivityEvent,
} from './types';
import { Sidebar } from './components/shell/Sidebar';
import { Header } from './components/shell/Header';
import { CommandPalette } from './components/shell/CommandPalette';
import { Toast } from './components/common/Toast';
import { CommandCenterView } from './components/commandCenter/CommandCenterView';
import { ProjectsListView } from './components/projects/ProjectsListView';
import { ProjectDetailView } from './components/projects/ProjectDetailView';
import { HarnessView } from './components/harness/HarnessView';
import { AgentsView } from './components/agents/AgentsView';
import { WorkflowsView } from './components/workflows/WorkflowsView';
import { EngineeringStackView } from './components/stack/EngineeringStackView';
import { KnowledgeView } from './components/knowledge/KnowledgeView';
import { LabView } from './components/lab/LabView';
import { MemoryView } from './components/memory/MemoryView';
import { SettingsView } from './components/settings/SettingsView';
import { loadActivity, loadProjects } from './lib/api';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activityTimeline, setActivityTimeline] = useState<ActivityEvent[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [runtimeStateError, setRuntimeStateError] = useState('');
  const [runtimeStateLoading, setRuntimeStateLoading] = useState(true);
  const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<Project | null>(null);
  const [targetSliceId, setTargetSliceId] = useState<string | undefined>(undefined);

  // Navigation State
  const [activeSection, setActiveSection] = useState<NavigationSection>('command-center');
  const [activeHarnessSub, setActiveHarnessSub] = useState<HarnessSubSection>('overview');
  const [activeAgentSub, setActiveAgentSub] = useState<AgentSubSection>('library');
  const [activeKnowledgeSub, setActiveKnowledgeSub] = useState<KnowledgeSubSection>('kikademy');
  const [activeLabSub, setActiveLabSub] = useState<LabSubSection>('experiments');
  const [activeMemorySub, setActiveMemorySub] = useState<MemorySubSection>('decisions');

  // UI State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleCommandPaletteShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandPaletteOpen((current) => !current);
      }
    };
    window.addEventListener('keydown', handleCommandPaletteShortcut);
    return () => window.removeEventListener('keydown', handleCommandPaletteShortcut);
  }, []);

  useEffect(() => {
    let mounted = true;

    const refreshRuntimeState = async () => {
      const [projectResult, activityResult] = await Promise.allSettled([
        loadProjects(),
        loadActivity(),
      ]);

      if (!mounted) return;

      if (projectResult.status === 'fulfilled') {
        setProjects(projectResult.value);
        setActiveProject((current) =>
          (current
            ? projectResult.value.find((project) => project.id === current.id)
            : undefined) ||
          projectResult.value[0] ||
          null
        );
      }

      if (activityResult.status === 'fulfilled') {
        setActivityTimeline(activityResult.value);
      }

      const failures = [projectResult, activityResult]
        .filter((result) => result.status === 'rejected')
        .map((result) =>
          result.status === 'rejected'
            ? result.reason instanceof Error
              ? result.reason.message
              : String(result.reason)
            : ''
        )
        .filter(Boolean);
      setRuntimeStateError(failures.join(' · '));
      setRuntimeStateLoading(false);
    };

    void refreshRuntimeState();
    const timer = window.setInterval(refreshRuntimeState, 60_000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleSelectSection = (section: NavigationSection) => {
    setActiveSection(section);
    if (section !== 'projects') {
      setSelectedProjectForDetail(null);
    }
  };

  const handleOpenProjectDetail = (proj: Project, sliceId?: string) => {
    setActiveProject(proj);
    setSelectedProjectForDetail(proj);
    setTargetSliceId(sliceId);
    setActiveSection('projects');
  };

  const handleGlobalNavigate = (section: NavigationSection, sub?: string) => {
    setActiveSection(section);
    if (section === 'harness' && sub) {
      setActiveHarnessSub(sub as HarnessSubSection);
    }
    if (section === 'agents' && sub) {
      setActiveAgentSub(sub as AgentSubSection);
    }
    if (section === 'knowledge' && sub) {
      setActiveKnowledgeSub(sub as KnowledgeSubSection);
    }
    if (section === 'lab' && sub) {
      setActiveLabSub(sub as LabSubSection);
    }
    if (section === 'memory' && sub) {
      setActiveMemorySub(sub as MemorySubSection);
    }
    if (section !== 'projects') {
      setSelectedProjectForDetail(null);
    }
  };

  // Compute Breadcrumb Sub-label
  const getSubSectionLabel = () => {
    if (activeSection === 'harness') {
      return activeHarnessSub.toUpperCase();
    }
    if (activeSection === 'agents') {
      return activeAgentSub.toUpperCase();
    }
    if (activeSection === 'knowledge') {
      return activeKnowledgeSub.toUpperCase();
    }
    if (activeSection === 'lab') {
      return activeLabSub.toUpperCase();
    }
    if (activeSection === 'memory') {
      return activeMemorySub.toUpperCase();
    }
    return undefined;
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex font-sans">
      {/* 1. Collapsible Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        activeHarnessSub={activeHarnessSub}
        onSelectHarnessSub={(sub) => {
          setActiveSection('harness');
          setActiveHarnessSub(sub);
        }}
        activeAgentSub={activeAgentSub}
        onSelectAgentSub={(sub) => {
          setActiveSection('agents');
          setActiveAgentSub(sub);
        }}
        activeKnowledgeSub={activeKnowledgeSub}
        onSelectKnowledgeSub={(sub) => {
          setActiveSection('knowledge');
          setActiveKnowledgeSub(sub);
        }}
        activeLabSub={activeLabSub}
        onSelectLabSub={(sub) => {
          setActiveSection('lab');
          setActiveLabSub(sub);
        }}
        activeMemorySub={activeMemorySub}
        onSelectMemorySub={(sub) => {
          setActiveSection('memory');
          setActiveMemorySub(sub);
        }}
        isMobileOpen={isMobileMenuOpen}
        projectCount={projects.length}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Main Content Canvas (Offset for desktop sidebar) */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 min-h-screen">
        {/* Header */}
        <Header
          activeSection={activeSection}
          activeProject={activeProject}
          projects={projects}
          onSelectProject={(proj) => {
            setActiveProject(proj);
            showToast(`Switched active context to ${proj.name}`);
          }}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          subSectionLabel={getSubSectionLabel()}
        />

        {/* Viewport Workspace */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeSection === 'command-center' &&
            (runtimeStateLoading ? (
              <section
                className="w-full max-w-[1600px] mx-auto border border-neutral-800 bg-neutral-950 p-6"
                role="status"
                aria-live="polite"
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  LOADING RUNTIME STATE
                </div>
                <h1 className="text-lg font-semibold text-neutral-100 mt-1">
                  Loading projects and activity…
                </h1>
                <p className="text-xs text-neutral-500 mt-1">
                  The dashboard is waiting for persisted platform state before rendering operational context.
                </p>
              </section>
            ) : activeProject ? (
              <CommandCenterView
                activeProject={activeProject}
                allProjects={projects}
                activityTimeline={activityTimeline}
                onSelectProject={(proj) => {
                  setActiveProject(proj);
                  showToast(`Switched active project context to ${proj.name}`);
                }}
                onNavigateToSlice={(proj, sliceId) => {
                  handleOpenProjectDetail(proj, sliceId);
                }}
                onNavigateToHarness={(sub) => {
                  setActiveSection('harness');
                  if (sub) setActiveHarnessSub(sub as HarnessSubSection);
                }}
                onNavigateToProjects={() => {
                  setActiveSection('projects');
                  setSelectedProjectForDetail(null);
                }}
                onNavigateToLab={(sub) => {
                  setActiveSection('lab');
                  if (sub) setActiveLabSub(sub as LabSubSection);
                }}
                onProjectsSynchronized={(syncedProjects) => {
                  setProjects(syncedProjects);
                  setActiveProject((current) =>
                    (current
                      ? syncedProjects.find((project) => project.id === current.id)
                      : undefined) ||
                    syncedProjects[0] ||
                    null
                  );
                }}
                onShowToast={showToast}
              />
            ) : (
              <section className="max-w-4xl mx-auto border border-neutral-800 bg-neutral-950 p-8">
                <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  PERSISTED PROJECT REGISTRY
                </div>
                <h1 className="text-lg font-semibold text-neutral-100 mt-1">
                  {runtimeStateError ? 'Project state unavailable' : 'No projects registered yet'}
                </h1>
                <p className="text-xs text-neutral-400 mt-2 max-w-2xl leading-relaxed">
                  {runtimeStateError
                    ? 'The dashboard will not substitute bundled sample projects when the API cannot provide project state. ' +
                      runtimeStateError
                    : 'Create your first project in the Project Registry. The dashboard intentionally starts empty instead of treating prototype seed data as live state.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('projects');
                    setSelectedProjectForDetail(null);
                  }}
                  className="mt-4 px-3 py-1.5 bg-neutral-100 text-neutral-900 text-xs font-mono font-medium hover:bg-white"
                >
                  Open Project Registry
                </button>
              </section>
            ))}

          {activeSection === 'projects' && (
            <>
              {selectedProjectForDetail ? (
                <ProjectDetailView
                  project={selectedProjectForDetail}
                  initialSliceId={targetSliceId}
                  onBack={() => {
                    setSelectedProjectForDetail(null);
                    setTargetSliceId(undefined);
                  }}
                  onShowToast={showToast}
                />
              ) : (
                <ProjectsListView
                  projects={projects}
                  onSelectProject={(p) => {
                    setSelectedProjectForDetail(p);
                    setActiveProject(p);
                  }}
                  onProjectCreated={(project) => {
                    setProjects((current) => [project, ...current]);
                    setActiveProject(project);
                  }}
                  onProjectUpdated={(project) => {
                    setProjects((current) =>
                      current.map((item) => (item.id === project.id ? project : item))
                    );
                    setActiveProject((current) =>
                      current?.id === project.id ? project : current
                    );
                    setSelectedProjectForDetail((current) =>
                      current?.id === project.id ? project : current
                    );
                  }}
                  onProjectArchived={(project) => {
                    setProjects((current) =>
                      current.map((item) => (item.id === project.id ? project : item))
                    );
                    setActiveProject((current) =>
                      current?.id === project.id ? project : current
                    );
                  }}
                  onShowToast={showToast}
                />
              )}
            </>
          )}

          {activeSection === 'harness' && (
            <HarnessView
              activeSubSection={activeHarnessSub}
              onSelectSubSection={setActiveHarnessSub}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'agents' && (
            <AgentsView
              activeSubSection={activeAgentSub}
              onSelectSubSection={setActiveAgentSub}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'workflows' && <WorkflowsView />}

          {activeSection === 'stack' && <EngineeringStackView />}

          {activeSection === 'knowledge' && (
            <KnowledgeView
              activeSubSection={activeKnowledgeSub}
              onSelectSubSection={setActiveKnowledgeSub}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'lab' && (
            <LabView
              activeSubSection={activeLabSub}
              onSelectSubSection={setActiveLabSub}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'memory' && (
            <MemoryView
              activeSubSection={activeMemorySub}
              onSelectSubSection={setActiveMemorySub}
              onShowToast={showToast}
            />
          )}

          {activeSection === 'settings' && <SettingsView onShowToast={showToast} />}
        </main>
      </div>

      {/* 3. Global Command Palette (⌘K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        projects={projects}
        onNavigate={handleGlobalNavigate}
        onSelectProject={(proj) => {
          setActiveProject(proj);
          setSelectedProjectForDetail(proj);
          setActiveSection('projects');
        }}
      />

      {/* 4. Action Feedback Toast */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}

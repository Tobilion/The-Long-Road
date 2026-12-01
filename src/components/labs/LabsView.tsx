import React, { useState } from 'react';
import {
  Activity,
  Brain,
  CheckCircle2,
  Cpu,
  FlaskConical,
  KeyRound,
  Layers,
  Network,
  Scissors,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { useRoadmap } from '../../store/RoadmapContext';
import { MasterArtifactShelf } from '../workbench/MasterArtifactShelf';
import { NetSecFrontiersWorkbench } from '../workbench/NetSecFrontiersWorkbench';
import { PlatformWorkbench } from '../workbench/PlatformWorkbench';
import { AdversarialFgsmLab } from './AdversarialFgsmLab';
import { AttentionLab } from './AttentionLab';
import { BigODoublingLab } from './BigODoublingLab';
import { BpeTokenizerLab } from './BpeTokenizerLab';
import { CryptoPlaygroundLab } from './CryptoPlaygroundLab';
import { LogDetectiveLab } from './LogDetectiveLab';
import { MemoryPointersLab } from './MemoryPointersLab';
import { NeuralNetLab } from './NeuralNetLab';
import { OptimizerLab } from './OptimizerLab';
import { PacketJourneyLab } from './PacketJourneyLab';
import { SecuritySandboxLab } from './SecuritySandboxLab';

type LabId =
  | 'big-o'
  | 'memory'
  | 'optimizer'
  | 'neural-net'
  | 'attention'
  | 'bpe'
  | 'packet'
  | 'crypto'
  | 'sandbox'
  | 'log-detective'
  | 'fgsm';

interface LabMeta {
  id: LabId;
  title: string;
  phaseTag: string;
  track: 'CS & Systems' | 'ML & LLMs' | 'Net & Security';
  icon: React.ComponentType<{ className?: string }>;
}

const LAB_CATALOG: LabMeta[] = [
  { id: 'big-o', title: 'Big-O Doubling Lab', phaseTag: 'Phase 1', track: 'CS & Systems', icon: Activity },
  { id: 'memory', title: 'Memory & Pointers', phaseTag: 'Phase 3', track: 'CS & Systems', icon: Cpu },
  { id: 'optimizer', title: 'Optimizer Playground', phaseTag: 'Phase 2/5', track: 'ML & LLMs', icon: TrendingDown },
  { id: 'neural-net', title: 'Neural Net Playground', phaseTag: 'Phase 5', track: 'ML & LLMs', icon: Brain },
  { id: 'attention', title: 'Attention Visualizer', phaseTag: 'Phase 6', track: 'ML & LLMs', icon: Sparkles },
  { id: 'bpe', title: 'BPE Tokenizer Stepper', phaseTag: 'Phase 6', track: 'ML & LLMs', icon: Scissors },
  { id: 'packet', title: "Packet's Journey", phaseTag: 'Phase 4/7', track: 'Net & Security', icon: Network },
  { id: 'crypto', title: 'Crypto Playground', phaseTag: 'Phase 7', track: 'Net & Security', icon: KeyRound },
  { id: 'sandbox', title: 'Security Sandbox', phaseTag: 'Phase 7', track: 'Net & Security', icon: ShieldAlert },
  { id: 'log-detective', title: 'Log Detective', phaseTag: 'Phase 7/8', track: 'Net & Security', icon: Search },
  { id: 'fgsm', title: 'Adversarial FGSM', phaseTag: 'Phase 8', track: 'ML & LLMs', icon: FlaskConical },
];

export const LabsView: React.FC = () => {
  const { activeRoadmap, state, toggleLabCompleted } = useRoadmap();
  const [sectionMode, setSectionMode] = useState<'workbench' | 'simulations'>('workbench');
  const [activeLabId, setActiveLabId] = useState<LabId>('big-o');

  const activeLab = LAB_CATALOG.find((l) => l.id === activeLabId) ?? LAB_CATALOG[0];
  const isCompleted = state.completedLabs.includes(activeLab.id);
  const roadmapId = activeRoadmap.meta.id;

  const workbenchLabel =
    roadmapId === 'platform-v1'
      ? 'Platform Workbench (Contracts & Incidents)'
      : roadmapId === 'netsec-v2'
        ? 'NetSec Workbench (20 Frontiers & Kit)'
        : `${activeRoadmap.meta.shortTitle} Artifact Shelf`;

  return (
    <div className="space-y-6">
      {/* Header + Submode Switch */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="font-mono-num text-xs text-[var(--text-muted)]">
            {activeRoadmap.meta.shortTitle} · Track-Native Tools + 11 First-Principles Simulations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
            Labs &amp; Engineering Workbench
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSectionMode('workbench')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              sectionMode === 'workbench'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            {workbenchLabel}
          </button>
          <button
            type="button"
            onClick={() => setSectionMode('simulations')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              sectionMode === 'simulations'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            11 Concept Labs ({state.completedLabs.length}/{LAB_CATALOG.length})
          </button>
        </div>
      </header>

      {/* Active Track Workbench */}
      {sectionMode === 'workbench' && (
        <div>
          {roadmapId === 'platform-v1' && <PlatformWorkbench />}
          {roadmapId === 'netsec-v2' && <NetSecFrontiersWorkbench />}
          {(roadmapId === 'master-v2' || roadmapId === 'long-road-156') && (
            <MasterArtifactShelf />
          )}
        </div>
      )}

      {/* 11 Interactive Concept Sims */}
      {sectionMode === 'simulations' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-[var(--accent-primary)]" />
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    Interactive Concept Labs
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  11 safe, in-browser simulations built to build first-principles intuition before shipping projects.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
                  {state.completedLabs.length} / {LAB_CATALOG.length} Explored
                </span>
                <button
                  type="button"
                  onClick={() => toggleLabCompleted(activeLab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isCompleted
                      ? 'bg-[var(--status-complete)] text-white'
                      : 'border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {isCompleted ? 'Explored (+XP Logged)' : 'Mark Lab Explored'}
                </button>
              </div>
            </div>

            {/* 11-Lab Selector Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {LAB_CATALOG.map((lab) => {
                const Icon = lab.icon;
                const active = lab.id === activeLabId;
                const done = state.completedLabs.includes(lab.id);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setActiveLabId(lab.id)}
                    className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <Icon
                        className={`h-4 w-4 ${
                          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                        }`}
                      />
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {done ? 'DONE' : lab.phaseTag}
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-semibold leading-snug text-[var(--text-primary)]">
                      {lab.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div>
            {activeLabId === 'big-o' && <BigODoublingLab />}
            {activeLabId === 'memory' && <MemoryPointersLab />}
            {activeLabId === 'optimizer' && <OptimizerLab />}
            {activeLabId === 'neural-net' && <NeuralNetLab />}
            {activeLabId === 'attention' && <AttentionLab />}
            {activeLabId === 'bpe' && <BpeTokenizerLab />}
            {activeLabId === 'packet' && <PacketJourneyLab />}
            {activeLabId === 'crypto' && <CryptoPlaygroundLab />}
            {activeLabId === 'sandbox' && <SecuritySandboxLab />}
            {activeLabId === 'log-detective' && <LogDetectiveLab />}
            {activeLabId === 'fgsm' && <AdversarialFgsmLab />}
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Brain } from 'lucide-react';
import { BehavioralLog } from '../../types/astraOrbit';

interface BehavioralTabProps {
  behavioralLog: BehavioralLog;
}

export const BehavioralTab: React.FC<BehavioralTabProps> = ({ behavioralLog }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Brain className="w-6 h-6 text-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white">
              Real-Time Behavioral Health &amp; Neurocognitive Monitoring
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Continuous voice biomarker analysis, facial fatigue tracking, and isolation index scoring delivering offline psychological interventions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs text-slate-400 font-mono">Voice Stress Biomarker</div>
          <div className="text-2xl font-black text-cyan-400">{behavioralLog.voiceStress}</div>
          <p className="text-xs text-slate-400">
            Parsed via suit mic frequency analysis during crew debriefs.
          </p>
        </div>

        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs text-slate-400 font-mono">Facial Fatigue Index</div>
          <div className="text-2xl font-black text-amber-400">{behavioralLog.facialFatigue}</div>
          <p className="text-xs text-slate-400">
            Tracked via helmet visor optical camera micro-expressions.
          </p>
        </div>

        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs text-slate-400 font-mono">Isolation &amp; Confinement Status</div>
          <div className="text-2xl font-black text-emerald-400">{behavioralLog.isolationIndex}</div>
          <p className="text-xs text-slate-400">
            Autonomous cognitive vigilance task (PVT) score nominal.
          </p>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  Accessibility,
  Activity,
  CheckCircle2,
  Eye,
  Fingerprint,
  Lock,
  Mic,
  Radio,
  Scan,
  Sparkles,
} from 'lucide-react';
import {
  AccessibilityProfile,
  AuthStep,
  MobilityProfile,
  SensoryAccessibilityMode,
} from '../../types/astraOrbit';

interface BiometricAuthScreenProps {
  authStep: AuthStep;
  crewName: string;
  setCrewName: (name: string) => void;
  accessibility: AccessibilityProfile;
  onUpdateAccessibility: (patch: Partial<AccessibilityProfile>) => void;
  scanProgress: number;
  scanStageText: string;
  onStartScan: () => void;
}

export const BiometricAuthScreen: React.FC<BiometricAuthScreenProps> = ({
  authStep,
  crewName,
  setCrewName,
  accessibility,
  onUpdateAccessibility,
  scanProgress,
  scanStageText,
  onStartScan,
}) => {
  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 font-sans flex items-center justify-center p-4 selection:bg-cyan-500 selection:text-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08)_0,transparent_70%)] pointer-events-none"></div>

      <div className="bg-[#121214] border border-[#27272a] max-w-lg w-full p-7 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500"></div>

        <div className="bg-gradient-to-tr from-cyan-600/20 to-blue-600/20 p-4 rounded-2xl border border-cyan-800/40 mb-5 shadow-lg shadow-cyan-500/10">
          <Activity className="w-10 h-10 text-cyan-400 animate-pulse" />
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white mb-1">AstraOrbit Spacesuit Hub</h1>
        <p className="text-xs text-slate-400 mb-5">
          Inclusive Autonomous Edge-AI CDSS &amp; xEHR (Parastronaut-Ready)
        </p>

        {authStep === 'login' && (
          <div className="w-full space-y-4 animate-fade-in">
            <div className="bg-[#18181b] border border-[#27272a] p-4 rounded-2xl text-left space-y-2">
              <label className="text-[10px] text-cyan-400 font-mono block">
                ENTER CREW DESIGNATION / NAME
              </label>
              <input
                type="text"
                value={crewName}
                onChange={(e) => setCrewName(e.target.value)}
                placeholder="Commander Name..."
                className="w-full bg-[#121214] border border-[#27272a] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500 font-medium"
              />
            </div>

            {/* Crew Accessibility & Adaptive Profile */}
            <div className="bg-[#18181b] border border-[#27272a] p-4 rounded-2xl text-left space-y-3">
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-mono">
                <Accessibility className="w-4 h-4" />
                <span>CREW ACCESSIBILITY &amp; ADAPTIVE PROFILE</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">
                    SENSORY SUPPORT
                  </label>
                  <select
                    value={accessibility.sensoryMode}
                    onChange={(e) => {
                      const sensoryMode = e.target.value as SensoryAccessibilityMode;
                      onUpdateAccessibility({
                        sensoryMode,
                        largeText: sensoryMode === 'lowVision' ? true : accessibility.largeText,
                        visualAlertFlash: sensoryMode === 'deafOrHardOfHearing',
                      });
                    }}
                    className="w-full bg-[#121214] border border-[#27272a] rounded-xl px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  >
                    <option value="standard">Standard Sensory</option>
                    <option value="deafOrHardOfHearing">Deaf / Hard of Hearing (Visual Mode)</option>
                    <option value="lowVision">Low Vision (Large Text + Audio)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">
                    MOBILITY / LIMB PROFILE
                  </label>
                  <select
                    value={accessibility.mobilityProfile}
                    onChange={(e) =>
                      onUpdateAccessibility({
                        mobilityProfile: e.target.value as MobilityProfile,
                      })
                    }
                    className="w-full bg-[#121214] border border-[#27272a] rounded-xl px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  >
                    <option value="standard">Standard Mobility</option>
                    <option value="lowerLimbProsthesis">Lower-Limb Prosthesis (Parastronaut)</option>
                    <option value="upperLimbProsthesis">Upper-Limb Prosthesis / Difference</option>
                    <option value="reducedGrip">Reduced Hand Grip (Voice-First)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-[#18181b] border border-[#27272a] p-3.5 rounded-2xl text-left space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-mono">
                <Lock className="w-4 h-4" />
                <span>CHOOSE HANDS-FREE OR BIOMETRIC LOGIN</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Pick any credential method that fits your suit and body profile.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={onStartScan}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] hover:border-cyan-500/50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition group"
              >
                <Fingerprint className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition" />
                <span className="text-[10px] text-slate-300 font-mono">Fingerprint</span>
              </button>
              <button
                onClick={onStartScan}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] hover:border-blue-500/50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition group"
              >
                <Eye className="w-5 h-5 text-blue-400 group-hover:scale-110 transition" />
                <span className="text-[10px] text-slate-300 font-mono">Retinal Scan</span>
              </button>
              <button
                onClick={onStartScan}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] hover:border-emerald-500/50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition group"
              >
                <Mic className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
                <span className="text-[10px] text-slate-300 font-mono">Voice ID</span>
              </button>
              <button
                onClick={onStartScan}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] hover:border-indigo-500/50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition group"
              >
                <Scan className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition" />
                <span className="text-[10px] text-slate-300 font-mono">Access Card</span>
              </button>
            </div>

            <button
              onClick={onStartScan}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-3.5 px-6 rounded-xl transition shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 text-sm"
            >
              <Radio className="w-4 h-4 animate-spin" /> Initialize Biometric Login
            </button>
          </div>
        )}

        {authStep === 'scanning' && (
          <div className="w-full space-y-6 py-6 animate-fade-in">
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-cyan-500/30 animate-ping"></div>
              <div className="absolute inset-2 rounded-full border border-blue-500/50 animate-spin"></div>
              <div className="bg-cyan-500/20 rounded-full p-6 text-cyan-300">
                <Sparkles className="w-8 h-8 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono text-cyan-400 font-bold">{scanStageText}</div>
              <div className="w-full bg-[#18181b] rounded-full h-2.5 overflow-hidden border border-[#27272a]">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${scanProgress}%` }}
                ></div>
              </div>
              <div className="text-[10px] font-mono text-slate-400">{scanProgress}% Complete</div>
            </div>
          </div>
        )}

        {authStep === 'complete' && (
          <div className="w-full space-y-6 py-6 animate-fade-in">
            <div className="bg-emerald-950/40 border border-emerald-500/50 p-6 rounded-2xl flex flex-col items-center gap-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-pulse" />
              <h3 className="text-lg font-bold text-emerald-200">
                Welcome, {/^commander\b/i.test(crewName.trim()) ? crewName.trim() : `Commander ${crewName.trim()}`}
              </h3>
              <p className="text-xs text-slate-300">
                xEHR synchronized. Adaptive accessibility profile active.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 text-[10px] text-slate-500 font-mono">
          AstraOrbit Autonomous Mars OS • Inclusive Parastronaut Medical Suite
        </div>
      </div>
    </div>
  );
};

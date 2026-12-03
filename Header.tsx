import React from 'react';
import {
  Accessibility,
  Activity,
  Lock,
  MapPin,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AccessibilityProfile, SensoryAccessibilityMode } from '../../types/astraOrbit';

interface HeaderProps {
  crewName: string;
  location: string;
  onLocationChange: (location: string) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  accessibility: AccessibilityProfile;
  onUpdateAccessibility: (patch: Partial<AccessibilityProfile>) => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  crewName,
  location,
  onLocationChange,
  voiceEnabled,
  onToggleVoice,
  accessibility,
  onUpdateAccessibility,
  onLogout,
}) => {
  return (
    <header className="border-b border-[#27272a] bg-[#121214]/90 backdrop-blur sticky top-0 z-40 px-4 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-tr from-cyan-600 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-cyan-500/20">
          <Activity className="w-6 h-6 text-white animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
              AstraOrbit In-Suit OS
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/60 text-cyan-300 border border-cyan-800/40 font-mono">
              {crewName}
            </span>
            {(accessibility.sensoryMode !== 'standard' ||
              accessibility.mobilityProfile !== 'standard') && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/70 text-indigo-200 border border-indigo-700/50 font-mono flex items-center gap-1">
                <Accessibility className="w-3 h-3" /> Adaptive Mode
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Autonomous Edge AI CDSS &amp; Exploration Electronic Health Record (xEHR)
          </p>
        </div>
      </div>

      {/* Location Selector & Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-1.5 text-xs">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <select
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            className="bg-transparent text-slate-200 outline-none cursor-pointer font-medium"
          >
            <option value="Space Station (LEO)" className="bg-[#18181b]">
              Space Station (LEO)
            </option>
            <option value="Lunar Base (Artemis)" className="bg-[#18181b]">
              Lunar Base (Artemis)
            </option>
            <option value="Lunar Rover" className="bg-[#18181b]">
              Lunar Rover
            </option>
            <option value="Deep Space Transit" className="bg-[#18181b]">
              Deep Space Transit (Mars)
            </option>
          </select>
        </div>

        {/* Sensory Accessibility Quick Switch */}
        <div
          className="flex items-center gap-1.5 bg-[#18181b] border border-[#27272a] rounded-lg px-2.5 py-1.5 text-xs"
          title="Sensory accessibility mode"
        >
          <Accessibility className="w-3.5 h-3.5 text-indigo-400" />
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
            className="bg-transparent text-slate-200 outline-none cursor-pointer font-mono text-xs"
          >
            <option value="standard" className="bg-[#18181b]">
              Standard UI
            </option>
            <option value="deafOrHardOfHearing" className="bg-[#18181b]">
              Deaf / Visual Alerts
            </option>
            <option value="lowVision" className="bg-[#18181b]">
              Low Vision (A+ / Audio)
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onUpdateAccessibility({ largeText: !accessibility.largeText })}
          aria-pressed={accessibility.largeText}
          className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition ${
            accessibility.largeText
              ? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-200'
              : 'bg-[#18181b] border-[#27272a] text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Larger Text & High-Contrast Focus (Low-Vision Support)"
        >
          A+
        </button>

        <button
          type="button"
          onClick={onToggleVoice}
          aria-pressed={!voiceEnabled}
          className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold flex items-center gap-1.5 transition ${
            voiceEnabled
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30'
              : 'bg-[#18181b] border-[#27272a] text-slate-400 hover:text-slate-200 hover:border-slate-500'
          }`}
          title={
            voiceEnabled
              ? 'Voice On — Click to mute (read-only mode)'
              : 'Voice Muted — Click to unmute and hear Dr. Astra'
          }
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          <span>{voiceEnabled ? 'Voice On' : 'Muted'}</span>
        </button>

        <button
          onClick={onLogout}
          className="bg-red-950/40 hover:bg-red-900/40 border border-red-800/40 text-red-300 px-3 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1.5"
          title="Log Out / Lock Suit"
        >
          <Lock className="w-3.5 h-3.5" /> Log Out
        </button>
      </div>
    </header>
  );
};

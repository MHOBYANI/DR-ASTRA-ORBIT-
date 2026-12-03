import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ZeroConsumableMode } from '../../types/astraOrbit';

interface ZeroConsumableTabProps {
  zeroConsumableMode: ZeroConsumableMode;
  onSelectMode: (mode: ZeroConsumableMode) => void;
}

export const ZeroConsumableTab: React.FC<ZeroConsumableTabProps> = ({
  zeroConsumableMode,
  onSelectMode,
}) => {
  const [breathScanCount, setBreathScanCount] = useState(1);
  const [ivLitresRemaining, setIvLitresRemaining] = useState(480);
  const [salineBagsReady, setSalineBagsReady] = useState(1);

  const modes: { id: ZeroConsumableMode; label: string }[] = [
    { id: 'breath', label: 'Breath Nanosensor' },
    { id: 'water', label: 'Water-to-IV Synthesizer' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
            <h2 className="text-xl font-bold text-white">
              Zero-Consumable Diagnostics &amp; In-Situ IV Generation
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Reagentless optical breath-analyzing nanosensors and spacecraft water-to-sterile IV fluid synthesis with zero disposable cartridges.
          </p>
        </div>

        <div className="flex gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelectMode(m.id)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition ${
                zeroConsumableMode === m.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-[#18181b] text-slate-300 border border-[#27272a]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => onSelectMode('breath')}
          className={`bg-[#121214] border p-6 rounded-2xl shadow-xl space-y-4 transition cursor-pointer ${
            zeroConsumableMode === 'breath'
              ? 'border-cyan-500/70 ring-1 ring-cyan-500/30'
              : 'border-[#27272a] opacity-80 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Reagentless Breath Nanosensor</h3>
            {zeroConsumableMode === 'breath' && (
              <span className="text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
                Active Module
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Optical laser absorption spectroscopy analyzes exhaled VOCs (volatile organic compounds) to detect inflammation, metabolic stress, and microbial load instantly without chemical cartridges or blood pricks.
          </p>
          <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Acetone Level:</span>
              <span className="text-cyan-400 font-bold">0.65 ppm (Normal)</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Exhaled Nitric Oxide:</span>
              <span className="text-emerald-400 font-bold">18 ppb (Low Inflammation)</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Consumable Cartridges Used:</span>
              <span className="text-emerald-400 font-bold">
                0 ({breathScanCount} Optic Scans Logged)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectMode('breath');
              setBreathScanCount((c) => c + 1);
            }}
            className="w-full bg-[#18181b] hover:bg-[#27272a] border border-cyan-500/40 text-cyan-300 text-xs font-bold py-2.5 rounded-xl transition"
          >
            Run Reagentless VOC Breath Scan
          </button>
        </div>

        <div
          onClick={() => onSelectMode('water')}
          className={`bg-[#121214] border p-6 rounded-2xl shadow-xl space-y-4 transition cursor-pointer ${
            zeroConsumableMode === 'water'
              ? 'border-cyan-500/70 ring-1 ring-cyan-500/30'
              : 'border-[#27272a] opacity-80 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">In-Situ Water-to-IV Fluid Generator</h3>
            {zeroConsumableMode === 'water' && (
              <span className="text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
                Active Module
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Extracts potable water from environmental ECLSS recycling systems, purifies it via ultraviolet-nanofiltration, and reconstitutes pharmaceutical-grade isotonic saline (0.9% NaCl) on demand.
          </p>
          <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">ECLSS Water Reservoir:</span>
              <span className="text-cyan-400 font-bold">{ivLitresRemaining} Liters</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Sterile IV Bag Output:</span>
              <span className="text-emerald-400 font-bold">
                {salineBagsReady * 1000} mL Ready ({salineBagsReady} Bag{salineBagsReady > 1 ? 's' : ''})
              </span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Pyrogen Filter Status:</span>
              <span className="text-emerald-400 font-bold">100% Effective</span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectMode('water');
              setIvLitresRemaining((l) => Math.max(0, l - 1));
              setSalineBagsReady((b) => b + 1);
            }}
            className="w-full bg-[#18181b] hover:bg-[#27272a] border border-cyan-500/40 text-cyan-300 text-xs font-bold py-2.5 rounded-xl transition"
          >
            Synthesize 1000 mL Sterile Saline Bag
          </button>
        </div>
      </div>
    </div>
  );
};

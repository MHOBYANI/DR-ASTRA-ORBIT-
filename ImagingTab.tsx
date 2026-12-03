import React from 'react';
import { Scan } from 'lucide-react';
import { ImagingMode } from '../../types/astraOrbit';

interface ImagingTabProps {
  imagingMode: ImagingMode;
  onSelectMode: (mode: ImagingMode) => void;
}

export const ImagingTab: React.FC<ImagingTabProps> = ({ imagingMode, onSelectMode }) => {
  const modes: { id: ImagingMode; label: string }[] = [
    { id: 'bone', label: 'Bone Fracture Scan' },
    { id: 'softTissue', label: 'Internal Trauma OCT' },
    { id: 'dental', label: 'Dental Abscess Scan' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scan className="w-6 h-6 text-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white">
              Miniaturized Multi-Modal Imaging with Auto-Interpretation
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Pocket-sized X-ray, ultrasound, and OCT scanner paired with local edge AI that instantly interprets bone fractures, internal trauma, and dental abscesses.
          </p>
        </div>

        <div className="flex gap-2">
          {modes.map((img) => (
            <button
              key={img.id}
              onClick={() => onSelectMode(img.id)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition ${
                imagingMode === img.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-[#18181b] text-slate-300 border border-[#27272a]'
              }`}
            >
              {img.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col items-center justify-center min-h-[350px] relative">
          <div className="absolute top-4 left-4 text-[10px] font-mono uppercase bg-cyan-950 text-cyan-300 px-3 py-1 rounded border border-cyan-800">
            AI Image Interpretation Active
          </div>

          <div className="w-48 h-48 rounded-2xl border-2 border-cyan-500/50 bg-cyan-950/20 flex items-center justify-center relative overflow-hidden my-6">
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(6,182,212,0.2)_50%)] bg-[length:100%_8px]"></div>
            <Scan className="w-20 h-20 text-cyan-400 animate-pulse" />
          </div>

          <div className="text-xs font-mono text-slate-400">
            Mode: {imagingMode.toUpperCase()} SCANNER
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white">Edge AI Diagnostic Findings</h3>

          {imagingMode === 'bone' && (
            <div className="space-y-3">
              <div className="bg-emerald-950/30 border border-emerald-500/40 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-emerald-200">
                  Result: No Acute Cortical Fracture Detected
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  Tibia/fibula alignment is normal. Mild trabecular thinning consistent with microgravity bone density drift (-1.2 SD).
                </p>
              </div>
            </div>
          )}

          {imagingMode === 'softTissue' && (
            <div className="space-y-3">
              <div className="bg-amber-950/30 border border-amber-500/40 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-amber-200">
                  Result: Mild Fluid Accumulation in Pleural Space
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  Sub-pleural congestion noted. Recommend rehydration protocol and upright posture monitoring for 24 hours.
                </p>
              </div>
            </div>
          )}

          {imagingMode === 'dental' && (
            <div className="space-y-3">
              <div className="bg-red-950/30 border border-red-500/40 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-red-200">
                  Result: Early Periodontal Inflammation (Molar #14)
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Localized periapical radiolucency. Apply temporary antiseptic dressing from emergency dental kit.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

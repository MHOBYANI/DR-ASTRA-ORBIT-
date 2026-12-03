import React from 'react';
import { X } from 'lucide-react';
import { INDICATOR_EXPLANATIONS } from '../../data/medicalExplanations';
import { HealthDataMap, HealthIndicatorKey } from '../../types/astraOrbit';

interface IndicatorExplanationModalProps {
  modalIndicator: HealthIndicatorKey | null;
  healthData: HealthDataMap;
  onClose: () => void;
}

export const IndicatorExplanationModal: React.FC<IndicatorExplanationModalProps> = ({
  modalIndicator,
  healthData,
  onClose,
}) => {
  if (!modalIndicator || !INDICATOR_EXPLANATIONS[modalIndicator]) {
    return null;
  }

  const explanation = INDICATOR_EXPLANATIONS[modalIndicator];
  const indicator = healthData[modalIndicator];

  return (
    <div className="fixed inset-0 z-50 bg-[#09090b]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121214] border border-[#27272a] max-w-lg w-full p-6 rounded-2xl shadow-xl relative animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#18181b]"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-3">{explanation.title}</h3>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">{explanation.text}</p>

        <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Current Value:{' '}
            <strong className="text-cyan-400 font-mono">
              {indicator?.value} {indicator?.unit}
            </strong>
          </span>
          <button
            onClick={onClose}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg transition"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};

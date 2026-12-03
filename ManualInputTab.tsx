import React from 'react';
import { Stethoscope } from 'lucide-react';
import {
  HealthDataMap,
  HealthIndicatorKey,
  InputFormState,
} from '../../types/astraOrbit';

interface ManualInputTabProps {
  inputForm: InputFormState;
  setInputForm: React.Dispatch<React.SetStateAction<InputFormState>>;
  healthData: HealthDataMap;
  onSubmitInput: (e: React.FormEvent) => void;
}

const INDICATOR_HINTS: Record<HealthIndicatorKey, string> = {
  heartRate: 'Target resting range: 55–100 bpm. Measure after 5 minutes of calm rest.',
  bloodPressure: 'Target systolic range: 95–135 mmHg. Keep cuff level with the heart.',
  bloodGlucose: 'Target fasting range: 70–130 mg/dL. Log before or 2 hrs after ration meal.',
  bodyTemp: 'Target core range: 36.0–37.5 °C. Use tympanic or suit dermal sensor.',
  radiationExposure: 'Caution above 35 mSv cumulative; alert threshold 100 mSv.',
  boneDensityTScore: 'Normal: > -1.0 SD; Osteopenia drift: -1.0 to -2.5 SD.',
  sleepQuality: 'Target restorative sleep: 7.0+ hrs per cycle. Below 6.0 hrs triggers red alert.',
  moodScore: 'Scale 1–10 (10 = optimal focus & calm). Below 6 triggers behavioral check-in.',
};

export const ManualInputTab: React.FC<ManualInputTabProps> = ({
  inputForm,
  setInputForm,
  healthData,
  onSubmitInput,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Stethoscope className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Manual Health Indicator Input</h2>
          </div>
          <p className="text-xs text-slate-400">
            Input telemetry manually or from connected spacecraft medical hardware. Each field includes measurement tips to eliminate operational error.
          </p>
        </div>

        <form onSubmit={onSubmitInput} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
              Select Indicator
            </label>
            <select
              value={inputForm.indicator}
              onChange={(e) =>
                setInputForm({
                  ...inputForm,
                  indicator: e.target.value as HealthIndicatorKey,
                })
              }
              className="w-full bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-cyan-500 transition"
            >
              <option value="heartRate" className="bg-[#18181b]">
                Heart Rate (bpm)
              </option>
              <option value="bloodPressure" className="bg-[#18181b]">
                Blood Pressure (mmHg)
              </option>
              <option value="bloodGlucose" className="bg-[#18181b]">
                Blood Glucose (mg/dL)
              </option>
              <option value="bodyTemp" className="bg-[#18181b]">
                Body Temperature (°C)
              </option>
              <option value="radiationExposure" className="bg-[#18181b]">
                Radiation Exposure (mSv)
              </option>
              <option value="boneDensityTScore" className="bg-[#18181b]">
                Bone Density T-Score (SD)
              </option>
              <option value="sleepQuality" className="bg-[#18181b]">
                Sleep Quality (hrs)
              </option>
              <option value="moodScore" className="bg-[#18181b]">
                Behavioral Resilience Mood (/10)
              </option>
            </select>
            <p className="text-[11px] text-cyan-400/80 mt-1.5 font-mono">
              Tip: {INDICATOR_HINTS[inputForm.indicator]}
            </p>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">
              Numerical Value
            </label>
            <input
              type="number"
              step="any"
              required
              placeholder="Enter value..."
              value={inputForm.value}
              onChange={(e) => setInputForm({ ...inputForm, value: e.target.value })}
              className="w-full bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-cyan-500 transition font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 py-3 rounded-xl font-bold transition shadow-lg shadow-cyan-500/20"
          >
            Submit to xEHR Engine
          </button>
        </form>
      </div>

      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">21-Day Trend &amp; Drift Analysis</h2>
            <span className="text-xs bg-[#18181b] text-slate-300 px-2.5 py-1 rounded-md font-mono border border-[#27272a]">
              Normal Range Shaded
            </span>
          </div>
          <p className="text-xs text-slate-400 mb-6">
            Drift detection algorithm compares current values against previous 4 readings to catch negative trajectories early.
          </p>

          <div className="space-y-4">
            {Object.entries(healthData)
              .slice(0, 4)
              .map(([key, data]) => (
                <div key={key} className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-slate-200 uppercase">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span className="font-mono text-cyan-400">
                      {data.value} {data.unit}
                    </span>
                  </div>
                  <div className="h-10 flex items-end gap-1.5 bg-[#121214] p-2 rounded-lg relative">
                    <div className="absolute inset-x-0 top-2 bottom-2 bg-emerald-500/10 border-y border-emerald-500/20 rounded pointer-events-none"></div>
                    {data.history.map((val, idx) => (
                      <div
                        key={idx}
                        className="flex-1 bg-cyan-500 rounded-t transition-all relative z-10"
                        style={{
                          height: `${Math.min(
                            28,
                            Math.max(
                              8,
                              (Math.abs(val) / Math.max(1, ...data.history.map(Math.abs))) * 24
                            )
                          )}px`,
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#27272a] flex items-center justify-between text-xs text-slate-400">
          <span>Storage: Local xEHR JSON persistence active</span>
          <span className="text-emerald-400 font-mono">Sync Status: OK</span>
        </div>
      </div>
    </div>
  );
};

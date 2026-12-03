import React from 'react';
import { AlertTriangle, Camera, Scan, Stethoscope } from 'lucide-react';
import { ArProcedureId } from '../../types/astraOrbit';

interface ArGuidanceTabProps {
  arProcedure: ArProcedureId;
  onSelectProcedure: (proc: ArProcedureId) => void;
}

export const ArGuidanceTab: React.FC<ArGuidanceTabProps> = ({
  arProcedure,
  onSelectProcedure,
}) => {
  const procedures: { id: ArProcedureId; label: string }[] = [
    { id: 'ultrasound', label: 'Point-of-Care Ultrasound' },
    { id: 'chestTube', label: 'Emergency Chest Tube' },
    { id: 'dental', label: 'Dental Trauma Care' },
  ];

  const steps = [
    {
      step: 1,
      title: 'Visor Calibration',
      desc: 'Activate AR helmet overlay and confirm biometric pupil tracking lock.',
    },
    {
      step: 2,
      title: 'Anatomical Mapping',
      desc: 'Edge AI scans patient torso/limb to project glowing holographic guidance paths.',
    },
    {
      step: 3,
      title: 'Haptic Feedback',
      desc: 'Suit gloves provide tactile resistance when probe or surgical tool reaches correct angle.',
    },
    {
      step: 4,
      title: 'Automated xEHR Logging',
      desc: 'Procedure video stream and vital signs are logged locally for post-recovery review.',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Camera className="w-6 h-6 text-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white">
              Just-in-Time (JIT) Augmented Reality Procedure Guidance
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Haptic and multi-modal AR guides overlaying anatomical landmarks onto the patient in real time during trauma emergencies without ground support.
          </p>
        </div>

        <div className="flex gap-2">
          {procedures.map((proc) => (
            <button
              key={proc.id}
              onClick={() => onSelectProcedure(proc.id)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition ${
                arProcedure === proc.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-[#18181b] text-slate-300 border border-[#27272a]'
              }`}
            >
              {proc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0,transparent_70%)] pointer-events-none"></div>

          <div className="absolute top-4 left-4 z-10 text-[10px] font-mono uppercase bg-cyan-950/80 text-cyan-300 px-3 py-1 rounded-full border border-cyan-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span> AR Holographic Spatial Overlay Active
          </div>

          {arProcedure === 'ultrasound' && (
            <div className="text-center space-y-4 max-w-md my-auto">
              <div className="w-24 h-24 rounded-full border-4 border-cyan-500 border-dashed mx-auto flex items-center justify-center animate-spin">
                <Scan className="w-10 h-10 text-cyan-400" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Placing Ultrasound Probe on Subcostal Window
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                AR Holographic Marker aligned with xiphoid process. Tilt probe 15 degrees cephalad to visualize right ventricle and pericardial effusion.
              </p>
            </div>
          )}

          {arProcedure === 'chestTube' && (
            <div className="text-center space-y-4 max-w-md my-auto">
              <div className="w-24 h-24 rounded-full border-4 border-red-500 border-dashed mx-auto flex items-center justify-center animate-pulse">
                <AlertTriangle className="w-10 h-10 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Emergency Thoracostomy / Chest Tube Insertion
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                AR Crosshairs locked on 4th intercostal space, anterior axillary line. Insert over superior rib border to avoid neurovascular bundle.
              </p>
            </div>
          )}

          {arProcedure === 'dental' && (
            <div className="text-center space-y-4 max-w-md my-auto">
              <div className="w-24 h-24 rounded-full border-4 border-indigo-500 border-dashed mx-auto flex items-center justify-center animate-pulse">
                <Stethoscope className="w-10 h-10 text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Acute Dental Abscess &amp; Temporary Filling
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                AR Zoom overlay activated for molar #30. Isolate area with sterile gauze, mix glass ionomer cement locally, and apply pressure.
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white">Step-by-Step Autonomous Execution</h3>
          <div className="space-y-3">
            {steps.map((s) => (
              <div
                key={s.step}
                className="bg-[#18181b] border border-[#27272a] p-3.5 rounded-xl flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {s.step}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">{s.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Minus, Pill } from 'lucide-react';
import { MedicationItem } from '../../types/astraOrbit';

interface MedicationsTabProps {
  medications: MedicationItem[];
  onAdjustStock: (id: number, delta: number) => void;
}

export const MedicationsTab: React.FC<MedicationsTabProps> = ({ medications, onAdjustStock }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Pill className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">
              Autonomous RFID &amp; Radiation-Potency Medication Shelf
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Automated RFID inventory tracking, cosmic radiation drug stability monitoring, and expiration alerts tied directly to the CDSS.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#18181b] border border-[#27272a] px-4 py-2 rounded-xl text-xs font-mono text-slate-300">
            Total RFID Items: <span className="text-cyan-400 font-bold">{medications.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medications.map((med) => {
          const isLowStock = med.stock <= 5;
          const isDegraded = parseFloat(med.potency) < 92;
          return (
            <div
              key={med.id}
              className={`bg-[#121214] border rounded-2xl p-5 shadow-lg flex flex-col justify-between relative overflow-hidden transition-all ${
                isLowStock || isDegraded ? 'border-red-500/60 bg-red-950/10' : 'border-[#27272a]'
              }`}
            >
              {isLowStock && (
                <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  Low Stock
                </div>
              )}
              {isDegraded && !isLowStock && (
                <div className="absolute top-0 right-0 bg-amber-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  Radiation Potency Loss
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs text-cyan-400 font-mono mb-1">
                  <span>{med.category}</span>
                  <span>{med.rfid}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{med.name}</h3>
                <div className="text-sm font-semibold text-slate-300 mb-3">{med.dosage}</div>

                <div className="bg-[#18181b] border border-[#27272a] p-3 rounded-xl mb-4 text-xs text-slate-300 space-y-1.5">
                  <div className="flex justify-between text-slate-400 font-mono">
                    <span>
                      Expiry: <strong className="text-slate-200">{med.expiry}</strong>
                    </span>
                    <span>
                      Potency:{' '}
                      <strong className={isDegraded ? 'text-red-400' : 'text-emerald-400'}>
                        {med.potency}
                      </strong>
                    </span>
                  </div>
                  <div className="text-slate-400 font-mono">
                    Schedule: <span className="text-slate-200">{med.schedule}</span>
                  </div>
                  <p className="text-slate-400 italic">"{med.hint}"</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-400">Stock Remaining:</span>
                  <span
                    className={`font-mono font-bold ${
                      isLowStock ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {med.stock} / {med.totalStock} units
                  </span>
                </div>

                <div className="w-full bg-[#18181b] rounded-full h-2 mb-4 overflow-hidden">
                  <div
                    className={`h-full transition-all ${isLowStock ? 'bg-red-500' : 'bg-cyan-500'}`}
                    style={{ width: `${(med.stock / med.totalStock) * 100}%` }}
                  ></div>
                </div>

                <div>
                  <button
                    onClick={() => onAdjustStock(med.id, -1)}
                    className="w-full bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-slate-200 text-xs py-2.5 rounded-lg font-medium flex items-center justify-center gap-1.5 transition"
                  >
                    <Minus className="w-3.5 h-3.5" /> Take Dose
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

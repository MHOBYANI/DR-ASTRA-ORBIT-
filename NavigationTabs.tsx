import React from 'react';
import {
  Activity,
  Brain,
  Camera,
  Layers,
  LucideIcon,
  MessageSquare,
  Pill,
  RefreshCw,
  Scan,
  Stethoscope,
  Sun,
} from 'lucide-react';
import { MedicationItem, SpaceWeatherSummary, TabId } from '../../types/astraOrbit';

interface NavigationTabsProps {
  activeTab: TabId;
  onSelectTab: (tabId: TabId) => void;
  medications: MedicationItem[];
  spaceWeather: SpaceWeatherSummary;
}

interface TabConfig {
  id: TabId;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onSelectTab,
  medications,
  spaceWeather,
}) => {
  const tabs: TabConfig[] = [
    { id: 'conversation', label: 'Dr. Astra CDSS AI', icon: MessageSquare, badge: 'Edge AI' },
    { id: 'dashboard', label: 'xEHR Overview', icon: Activity },
    {
      id: 'weather',
      label: 'Space Weather (DONKI)',
      icon: Sun,
      badge: spaceWeather.riskLevel.toUpperCase(),
    },
    {
      id: 'medications',
      label: 'RFID / Expiry Med Shelf',
      icon: Pill,
      badge: medications.filter((m) => m.stock <= 5 || parseFloat(m.potency) < 92).length,
    },
    { id: 'arGuidance', label: 'JIT AR Procedures', icon: Camera, badge: 'AR' },
    { id: 'zeroConsumable', label: 'Zero-Consumable Labs', icon: RefreshCw },
    { id: 'imaging', label: 'AI Imaging & XR', icon: Scan },
    { id: 'behavioral', label: 'Neuro/Behavioral', icon: Brain },
    { id: 'bodymap', label: '360° 5D Body Map', icon: Layers },
    { id: 'input', label: 'Manual Input', icon: Stethoscope },
  ];

  return (
    <nav className="bg-[#121214]/60 border-b border-[#27272a] px-4 lg:px-8 flex overflow-x-auto gap-2 py-2.5">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap relative ${
              isActive
                ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#18181b]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
            {tab.badge && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                  isActive
                    ? 'bg-slate-950 text-cyan-300'
                    : 'bg-cyan-950/80 text-cyan-300 border border-cyan-800'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

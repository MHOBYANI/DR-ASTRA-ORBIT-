import React from 'react';
import {
  Accessibility,
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  Download,
  HelpCircle,
  Volume2,
} from 'lucide-react';
import {
  AccessibilityProfile,
  HealthDataMap,
  HealthIndicatorKey,
  MedicationItem,
  SpaceWeatherSummary,
  TabId,
} from '../../types/astraOrbit';

interface DashboardTabProps {
  readinessScore: number;
  healthData: HealthDataMap;
  medications: MedicationItem[];
  spaceWeather: SpaceWeatherSummary;
  accessibility: AccessibilityProfile;
  onSpeakText: (text: string) => void;
  onExportReport: () => void;
  onSelectTab: (tabId: TabId) => void;
  onOpenModal: (key: HealthIndicatorKey) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  readinessScore,
  healthData,
  medications,
  spaceWeather,
  accessibility,
  onSpeakText,
  onExportReport,
  onSelectTab,
  onOpenModal,
}) => {
  const melatonin = medications.find((m) => m.name.toLowerCase().includes('melatonin'));
  const potassiumIodide = medications.find((m) =>
    m.name.toLowerCase().includes('potassium iodide')
  );

  const alerts: { severity: 'red' | 'yellow'; title: string; detail: string }[] = [];

  if (healthData.sleepQuality.status !== 'green') {
    alerts.push({
      severity: healthData.sleepQuality.status === 'red' ? 'red' : 'yellow',
      title: `Sleep Deficit Detected (${healthData.sleepQuality.value} hrs)`,
      detail: `Melatonin stock is ${melatonin ? `${melatonin.stock} left (${melatonin.potency} potency)` : 'tracked on shelf'}. Take 1 dose 30 minutes before sleep cycle or activate circadian lighting override.`,
    });
  }

  if (healthData.radiationExposure.status !== 'green') {
    alerts.push({
      severity: healthData.radiationExposure.status === 'red' ? 'red' : 'yellow',
      title: `Radiation Drift ${healthData.radiationExposure.drift === 'increasing' ? 'Rising' : 'Elevated'} (${healthData.radiationExposure.value} mSv)`,
      detail: `Solar flare particle count elevated in transit orbit. Relocate to shielded sleeping quarters and verify Potassium Iodide (${potassiumIodide ? potassiumIodide.stock : 0} units remaining).`,
    });
  }

  if (healthData.bodyTemp.status !== 'green') {
    alerts.push({
      severity: healthData.bodyTemp.status === 'red' ? 'red' : 'yellow',
      title: `Core Temperature Anomaly (${healthData.bodyTemp.value} °C)`,
      detail:
        'Check suit/cabin thermal loop, hydrate with electrolytes, and monitor for sub-clinical infection every 2 hours.',
    });
  }

  if (healthData.heartRate.status !== 'green') {
    alerts.push({
      severity: healthData.heartRate.status === 'red' ? 'red' : 'yellow',
      title: `Cardiovascular Rate Alert (${healthData.heartRate.value} bpm)`,
      detail:
        'Pause strenuous EVA or resistive activity, rest in place, and verify blood pressure and hydration status.',
    });
  }

  if (healthData.boneDensityTScore.status !== 'green') {
    alerts.push({
      severity: healthData.boneDensityTScore.status === 'red' ? 'red' : 'yellow',
      title: `Bone Mineral Density Drift (${healthData.boneDensityTScore.value} SD)`,
      detail:
        'Maintain daily ARED resistive loading and confirm Calcium + Vit D3 adherence on the RFID Med Shelf.',
    });
  }

  if (healthData.moodScore.status !== 'green') {
    alerts.push({
      severity: healthData.moodScore.status === 'red' ? 'red' : 'yellow',
      title: `Behavioral Resilience Check (${healthData.moodScore.value}/10)`,
      detail:
        'Elevated stress or isolation load logged. Schedule a 15-minute decompression break and check the Neuro/Behavioral tab.',
    });
  }

  if (
    accessibility.mobilityProfile !== 'standard' &&
    accessibility.socketStatus !== 'Nominal Fit'
  ) {
    alerts.push({
      severity: accessibility.socketStatus === 'Pressure Sore Risk' ? 'red' : 'yellow',
      title: `Prosthetic Socket & Residual Limb Alert (${accessibility.socketStatus})`,
      detail:
        'Inspect residual limb skin for redness, adjust spacer socks for microgravity fluid-shift volume change, and clean liner.',
    });
  }

  if (spaceWeather.riskLevel !== 'green') {
    alerts.push({
      severity: spaceWeather.riskLevel === 'red' ? 'red' : 'yellow',
      title: `NASA DONKI Space Weather: ${spaceWeather.evaStatus}`,
      detail: `${spaceWeather.headline} ${spaceWeather.guidance}`,
    });
  }

  const readAlertsAloud = () => {
    if (alerts.length === 0) {
      onSpeakText(
        `Readiness score is ${readinessScore} out of 100. All physiological indicators are nominal.`
      );
      return;
    }
    const summary = alerts.map((a) => `${a.title}. ${a.detail}`).join(' ');
    onSpeakText(`Readiness score is ${readinessScore} out of 100. ${summary}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Visual Alert Banner for Deaf / Hard-of-Hearing Mode */}
      {accessibility.visualAlertFlash && alerts.length > 0 && (
        <div className="bg-amber-950/50 border-2 border-amber-400/80 text-amber-100 px-5 py-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping flex-shrink-0" />
            <div className="text-xs sm:text-sm font-mono font-bold">
              VISUAL ALERT MODE (NO AUDIO REQUIRED): {alerts.length} Active Health Notice
              {alerts.length > 1 ? 's' : ''} — Review Red/Yellow Cards Below
            </div>
          </div>
          <Accessibility className="w-5 h-5 text-amber-300 flex-shrink-0" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
              <span>Autonomous xEHR Readiness Score</span>
              <Award className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-black tracking-tight text-white">{readinessScore}</span>
              <span className="text-slate-400 font-mono text-sm">/ 100 max</span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="w-full bg-[#18181b] rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  readinessScore > 80
                    ? 'bg-emerald-500'
                    : readinessScore > 60
                    ? 'bg-amber-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${readinessScore}%` }}
              ></div>
            </div>
            <p className="text-xs text-slate-400">
              {readinessScore > 80
                ? 'All xEHR telemetry feeds nominal. Mars transit autonomous readiness high.'
                : 'Some physiological trends require immediate intervention or medication adjustment.'}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#27272a] flex flex-col gap-2">
            <button
              onClick={onExportReport}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-500/20"
            >
              <Download className="w-4 h-4" /> Export Flight Surgeon PDF Report
            </button>
            <button
              type="button"
              onClick={readAlertsAloud}
              className="w-full bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-cyan-300 text-xs font-mono py-2 px-4 rounded-xl flex items-center justify-center gap-2 transition"
              title="Read readiness score and alerts aloud (Low-Vision Support)"
            >
              <Volume2 className="w-3.5 h-3.5" /> Read Readiness &amp; Alerts Aloud
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2.5 h-2.5 rounded-full animate-ping ${
                    alerts.length > 0 ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                ></div>
                <h2 className="text-lg font-bold text-white">Closed-Loop CDSS Actionable Guidance</h2>
              </div>
              <span className="text-xs bg-red-950/60 text-red-300 border border-red-800/40 px-2.5 py-1 rounded-md font-mono">
                Mars 35-min Delay Protocol
              </span>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <div className="bg-[#18181b]/80 border border-emerald-900/40 p-4 rounded-xl flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-200">
                      All Physiological Indicators Nominal
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      No active clinical alerts. Continue scheduled countermeasures and routine hydration.
                    </p>
                  </div>
                </div>
              ) : (
                alerts.map((alert, index) => (
                  <div
                    key={index}
                    className={`bg-[#18181b]/80 border p-3.5 rounded-xl flex items-start gap-3 ${
                      alert.severity === 'red' ? 'border-red-900/30' : 'border-amber-900/30'
                    }`}
                  >
                    {alert.severity === 'red' ? (
                      <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4
                        className={`text-sm font-semibold ${
                          alert.severity === 'red' ? 'text-red-200' : 'text-amber-200'
                        }`}
                      >
                        {alert.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">{alert.detail}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#27272a] text-xs text-slate-400 flex items-center justify-between">
            <span>Unified xEHR Automated Data Architecture Active</span>
            <button
              onClick={() => onSelectTab('conversation')}
              className="text-cyan-400 hover:underline flex items-center gap-1 font-medium"
            >
              Open CDSS Chat <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">
            Exploration Electronic Health Record (xEHR) Indicators
          </h3>
          <span className="text-xs text-slate-400">
            Click the <HelpCircle className="w-3 h-3 inline text-cyan-400" /> icon for space-context explanation
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.entries(healthData) as [HealthIndicatorKey, HealthDataMap[HealthIndicatorKey]][]).map(
            ([key, data]) => {
              const statusColor =
                data.status === 'green'
                  ? 'border-emerald-500/40 bg-emerald-950/10 text-emerald-400'
                  : data.status === 'yellow'
                  ? 'border-amber-500/40 bg-amber-950/10 text-amber-400'
                  : 'border-red-500/40 bg-red-950/10 text-red-400';

              const badgeBg =
                data.status === 'green'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : data.status === 'yellow'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-red-500/20 text-red-300';

              return (
                <div
                  key={key}
                  className={`border rounded-2xl p-4 bg-[#121214] shadow-lg relative flex flex-col justify-between ${statusColor}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono uppercase text-slate-400 tracking-wider">
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase font-bold ${badgeBg}`}
                        >
                          {data.status}
                        </span>
                        <button
                          onClick={() => onOpenModal(key)}
                          className="text-slate-400 hover:text-cyan-400 transition p-1"
                          title="Why this matters in space"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 my-2">
                      <span className="text-3xl font-black text-white">{data.value}</span>
                      <span className="text-sm font-mono text-slate-400">{data.unit}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#27272a] flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono">
                      Drift:{' '}
                      <span className={data.drift === 'stable' ? 'text-emerald-400' : 'text-amber-400'}>
                        {data.drift}
                      </span>
                    </span>
                    <div className="flex gap-1">
                      {data.history.map((val, idx) => (
                        <div
                          key={idx}
                          className="w-1.5 bg-cyan-500/60 rounded-t"
                          style={{
                            height: `${Math.min(
                              24,
                              Math.max(
                                6,
                                (Math.abs(val) / Math.max(1, ...data.history.map(Math.abs))) * 20
                              )
                            )}px`,
                          }}
                          title={`Recent: ${val}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Radio,
  RefreshCw,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { SpaceWeatherSummary } from '../../types/astraOrbit';

interface SpaceWeatherTabProps {
  spaceWeather: SpaceWeatherSummary;
  isLoadingWeather: boolean;
  onRefreshWeather: () => void;
  onAskDrAstraWeather: () => void;
}

export const SpaceWeatherTab: React.FC<SpaceWeatherTabProps> = ({
  spaceWeather,
  isLoadingWeather,
  onRefreshWeather,
  onAskDrAstraWeather,
}) => {
  const riskBadgeStyle =
    spaceWeather.riskLevel === 'red'
      ? 'bg-red-950/60 border-red-500/60 text-red-200'
      : spaceWeather.riskLevel === 'yellow'
      ? 'bg-amber-950/50 border-amber-500/60 text-amber-200'
      : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200';

  const sourceLabel =
    spaceWeather.source === 'nasa-donki'
      ? 'Live NASA DONKI'
      : spaceWeather.source === 'cached-donki'
      ? 'Cached NASA DONKI'
      : 'Offline Fallback';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sun className="w-6 h-6 text-amber-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white">
              NASA DONKI Space Weather Preview &amp; Radiation Guidance
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Live 7-day solar flare, particle storm (SEP), CME, and geomagnetic storm feed connected directly to Dr. Astra CDSS.
            If anything is unclear, ask Dr. Astra.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono px-3 py-1.5 rounded-xl bg-[#18181b] border border-[#27272a] text-cyan-300">
            Feed: {sourceLabel}
          </span>
          <span className="text-[11px] text-slate-400 font-mono px-3 py-1.5 rounded-xl bg-[#18181b] border border-[#27272a]">
            Last Sync: {spaceWeather.lastUpdated}
          </span>
          <button
            type="button"
            onClick={onRefreshWeather}
            disabled={isLoadingWeather}
            className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-slate-200 text-xs font-mono px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoadingWeather ? 'animate-spin' : ''}`} />
            {isLoadingWeather ? 'Syncing...' : 'Refresh DONKI'}
          </button>
          <button
            type="button"
            onClick={onAskDrAstraWeather}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition shadow-lg shadow-cyan-500/20"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Ask Dr. Astra About Weather
          </button>
        </div>
      </div>

      {spaceWeather.errorNote && (
        <div className="text-xs text-amber-300 bg-amber-950/30 border border-amber-800/40 px-4 py-3 rounded-xl font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{spaceWeather.errorNote}</span>
          <button
            type="button"
            onClick={onAskDrAstraWeather}
            className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 whitespace-nowrap"
          >
            Ask Dr. Astra for guidance
          </button>
        </div>
      )}

      {/* Weather Risk & Plain-English Crew/Dr Guidance Card */}
      <div className={`border rounded-2xl p-6 shadow-xl space-y-3 ${riskBadgeStyle}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {spaceWeather.riskLevel === 'red' ? (
              <ShieldAlert className="w-6 h-6 text-red-400" />
            ) : spaceWeather.riskLevel === 'yellow' ? (
              <AlertTriangle className="w-6 h-6 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            )}
            <h3 className="text-lg font-black">{spaceWeather.evaStatus}</h3>
          </div>
          <span className="text-xs font-mono uppercase px-3 py-1 rounded-full bg-black/30 border border-white/15 font-bold">
            Risk Level: {spaceWeather.riskLevel}
          </span>
        </div>
        <p className="text-sm font-semibold">{spaceWeather.headline}</p>
        <div className="bg-black/25 border border-white/10 rounded-xl p-4 text-xs sm:text-sm leading-relaxed">
          <strong className="text-cyan-300">Dr. Astra &amp; Flight Guidance: </strong>
          {spaceWeather.guidance}
        </div>
      </div>

      {/* 4 Telemetry Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Solar Flares (FLR)', count: spaceWeather.flares.length, desc: 'X-ray bursts from sunspots' },
          { label: 'Particle Storms (SEP)', count: spaceWeather.seps.length, desc: 'High-energy proton events' },
          { label: 'Coronal Mass Ejections', count: spaceWeather.cmes.length, desc: 'Solar plasma clouds (CME)' },
          {
            label: 'Geomagnetic Storms (Kp)',
            count: spaceWeather.gsts.length,
            desc: spaceWeather.gsts.length > 0 ? `Peak Kp ${Math.max(...spaceWeather.gsts.map((g) => g.maxKp)).toFixed(1)}` : 'No major storm',
          },
        ].map((box, idx) => (
          <div key={idx} className="bg-[#121214] border border-[#27272a] p-4 rounded-2xl shadow-lg">
            <div className="text-xs font-mono text-slate-400 uppercase">{box.label}</div>
            <div className="text-3xl font-black text-white my-1.5">{box.count}</div>
            <div className="text-xs text-slate-400">{box.desc}</div>
          </div>
        ))}
      </div>

      {/* Recent Events + NASA Bulletins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400" /> Recent Solar Flares, SEPs &amp; CMEs (7 Days)
          </h3>

          {spaceWeather.flares.length === 0 &&
          spaceWeather.seps.length === 0 &&
          spaceWeather.cmes.length === 0 ? (
            <div className="bg-[#18181b] border border-[#27272a] p-4 rounded-xl text-xs text-slate-400">
              No solar flares, particle storms, or major CMEs recorded in this 7-day window.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {spaceWeather.seps.map((s) => (
                <div key={s.sepID} className="bg-red-950/30 border border-red-800/40 p-3 rounded-xl text-xs">
                  <div className="font-mono font-bold text-red-300">SOLAR PARTICLE EVENT (SEP)</div>
                  <div className="text-slate-300 mt-0.5">Time: {s.eventTime} UTC</div>
                </div>
              ))}
              {spaceWeather.flares.map((f) => (
                <div key={f.flrID} className="bg-[#18181b] border border-[#27272a] p-3 rounded-xl text-xs flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-amber-300">
                      Solar Flare Class {f.classType}
                    </div>
                    <div className="text-slate-400">Region: {f.sourceLocation}</div>
                  </div>
                  <span className="font-mono text-slate-300">{f.peakTime} UTC</span>
                </div>
              ))}
              {spaceWeather.cmes.slice(0, 4).map((c) => (
                <div key={c.activityID} className="bg-[#18181b] border border-[#27272a] p-3 rounded-xl text-xs">
                  <div className="flex justify-between font-mono text-cyan-300 font-bold">
                    <span>CME Activity</span>
                    <span>{c.speedKms ? `${c.speedKms} km/s` : c.startTime}</span>
                  </div>
                  <div className="text-slate-400 mt-1 line-clamp-2">{c.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400" /> Official NASA DONKI Space Weather Bulletins
          </h3>

          {spaceWeather.notifications.length === 0 ? (
            <div className="bg-[#18181b] border border-[#27272a] p-4 rounded-xl text-xs text-slate-400">
              No active DONKI space weather bulletins loaded yet. Tap Refresh DONKI, or ask Dr. Astra for current radiation and EVA guidance.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {spaceWeather.notifications.map((n) => (
                <div key={n.messageID} className="bg-[#18181b] border border-[#27272a] p-3 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-cyan-400 font-bold">{n.messageType}</span>
                    <span className="text-slate-400">{n.messageIssueTime} UTC</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{n.messageBody}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

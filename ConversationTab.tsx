import React from 'react';
import {
  CheckSquare,
  ChevronRight,
  Cpu,
  Mic,
  MicOff,
  Radio,
  Send,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EMERGENCY_CDSS_PROMPTS } from '../../data/medicalExplanations';
import { AiMessage, HealthDataMap, SpaceWeatherSummary, TabId } from '../../types/astraOrbit';

interface ConversationTabProps {
  crewName: string;
  aiMessages: AiMessage[];
  isAiThinking: boolean;
  isAiSpeaking: boolean;
  isListening: boolean;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onSpeakMessage: (text: string) => void;
  aiInput: string;
  setAiInput: (value: string) => void;
  onSendAiMessage: (e: React.FormEvent) => void;
  onRunRoutineCheckIn: () => void;
  onToggleVoiceListening: () => void;
  healthData: HealthDataMap;
  spaceWeather: SpaceWeatherSummary;
  onAskDrAstraWeather: () => void;
  onSelectTab: (tabId: TabId) => void;
}

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1" />;
        }
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        const isUrgent = line.startsWith('⚠️ URGENT:');
        const isNextAction =
          line.startsWith('**DO THIS NOW:**') || line.startsWith('**NEXT ACTION:**');
        return (
          <p
            key={lineIdx}
            className={
              isUrgent
                ? 'text-red-300 font-semibold bg-red-950/40 border border-red-700/40 px-3 py-2 rounded-lg'
                : isNextAction
                ? 'text-cyan-200 bg-cyan-950/30 border border-cyan-800/40 px-3 py-2 rounded-lg mt-1'
                : ''
            }
          >
            {parts.map((part, partIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={partIdx} className="text-cyan-300 font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <React.Fragment key={partIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export const ConversationTab: React.FC<ConversationTabProps> = ({
  crewName,
  aiMessages,
  isAiThinking,
  isAiSpeaking,
  isListening,
  voiceEnabled,
  onToggleVoice,
  onSpeakMessage,
  aiInput,
  setAiInput,
  onSendAiMessage,
  onRunRoutineCheckIn,
  onToggleVoiceListening,
  healthData,
  spaceWeather,
  onAskDrAstraWeather,
  onSelectTab,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      {/* Conversation Window (Left 8 cols) */}
      <div className="lg:col-span-8 bg-[#121214] border border-[#27272a] rounded-2xl shadow-xl flex flex-col h-[650px] overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500"></div>

        {/* Chat Header */}
        <div className="p-4 border-b border-[#27272a] flex items-center justify-between bg-[#18181b]/50">
          <div className="flex items-center gap-3">
            <div className="bg-cyan-500/20 p-2.5 rounded-xl border border-cyan-800/40 text-cyan-400">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Dr. Astra Edge-AI CDSS Agent
                <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800 font-mono">
                  NASA HRP 5-Hazards Mode
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Autonomous spaceflight self-assessment, countermeasure guidance, and plain-English emergency triage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              aria-pressed={!voiceEnabled}
              className={`text-xs font-mono px-2.5 py-1 rounded-full border transition flex items-center gap-1.5 ${
                voiceEnabled
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
                  : 'bg-[#18181b] text-slate-400 border-[#27272a] hover:text-slate-200'
              }`}
              title={
                voiceEnabled
                  ? 'Voice On — Click to mute and read silently'
                  : 'Muted (Read-Only) — Click to unmute and hear voice'
              }
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceEnabled ? 'Voice On' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={onRunRoutineCheckIn}
              className="text-xs font-mono text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 px-2.5 py-1 rounded-full border border-cyan-700/60 transition"
              title="Complete scheduled mission health check-in"
            >
              + Routine Check-In
            </button>
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-800/40">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Edge AI Active
            </span>
          </div>
        </div>

        {/* Message History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#09090b]/40">
          {aiMessages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-cyan-600 text-slate-950'
                }`}
              >
                {msg.role === 'user' ? crewName.charAt(0) : 'Dr'}
              </div>
              <div
                className={`p-4 rounded-2xl max-w-xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600/20 border border-blue-500/30 text-blue-100 rounded-tr-none'
                    : 'bg-[#121214] border border-[#27272a] text-slate-200 rounded-tl-none shadow-md'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div>
                    {renderFormattedMessage(msg.text)}
                    {voiceEnabled && (
                      <div className="mt-2 pt-2 border-t border-[#27272a]/70 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onSpeakMessage(msg.text)}
                          className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
                          title="Listen to this response"
                        >
                          <Volume2 className="w-3 h-3" /> Read Aloud
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
          {isAiThinking && (
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono animate-pulse pl-11">
              <Cpu className="w-4 h-4 animate-spin" /> Dr. Astra evaluating spaceflight telemetry locally...
            </div>
          )}
          {isAiSpeaking && (
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono animate-pulse pl-11">
              <Mic className="w-4 h-4 animate-bounce" /> Dr. Astra speaking through suit audio...
            </div>
          )}
          {isListening && (
            <div className="flex items-center gap-2 text-red-400 text-xs font-mono animate-pulse pl-11">
              <Radio className="w-4 h-4 animate-spin" /> Listening to Suit Microphone for Voice Prompt...
            </div>
          )}
        </div>

        {/* Input Form & Voice Prompt Button */}
        <form
          onSubmit={onSendAiMessage}
          className="p-4 border-t border-[#27272a] bg-[#121214] flex gap-2 items-center"
        >
          <button
            type="button"
            onClick={onToggleVoiceListening}
            className={`p-3 rounded-xl border transition flex items-center justify-center ${
              isListening
                ? 'bg-red-500 text-slate-950 border-red-400 animate-pulse shadow-lg shadow-red-500/40'
                : 'bg-[#18181b] hover:bg-[#27272a] text-cyan-400 border-[#27272a]'
            }`}
            title={isListening ? 'Listening... Click to stop' : 'Speak Voice Prompt via Suit Mic'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder={
              isListening
                ? 'Listening to your voice prompt...'
                : 'Report symptoms, ask about the 5 Hazards, or request a health assessment...'
            }
            className="flex-1 bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-cyan-500 transition"
          />

          <button
            type="submit"
            disabled={isAiThinking}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>

      {/* Real-time Telemetry Auto-Fill Sidebar (Right 4 cols) */}
      <div className="lg:col-span-4 space-y-6">
        {/* NASA DONKI Space Weather Preview Card */}
        <div className="bg-[#121214] border border-[#27272a] p-5 rounded-2xl shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" /> NASA DONKI Weather Preview
            </h4>
            <span
              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                spaceWeather.riskLevel === 'green'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : spaceWeather.riskLevel === 'yellow'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {spaceWeather.riskLevel}
            </span>
          </div>
          <div className="text-xs font-semibold text-cyan-300">{spaceWeather.evaStatus}</div>
          <p className="text-xs text-slate-400 leading-relaxed">{spaceWeather.headline}</p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onAskDrAstraWeather}
              className="bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 py-2 px-2.5 rounded-xl text-[11px] font-bold transition"
            >
              Ask Dr. Astra Guide
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('weather')}
              className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-slate-300 py-2 px-2.5 rounded-xl text-[11px] font-mono transition"
            >
              Full DONKI Feed &gt;
            </button>
          </div>
        </div>

        <div className="bg-[#121214] border border-[#27272a] p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-cyan-400" /> xEHR Unified Telemetry Feed
            </h4>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
              Sync OK
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            All wearables, blood analyzers, and sensors feed automatically into this central xEHR record.
          </p>

          <div className="space-y-3">
            {[
              {
                key: 'bodyTemp',
                label: 'Core Body Temp',
                val: `${healthData.bodyTemp.value} °C`,
                status: healthData.bodyTemp.status,
              },
              {
                key: 'heartRate',
                label: 'Heart Rate',
                val: `${healthData.heartRate.value} bpm`,
                status: healthData.heartRate.status,
              },
              {
                key: 'sleepQuality',
                label: 'Restorative Sleep',
                val: `${healthData.sleepQuality.value} hrs`,
                status: healthData.sleepQuality.status,
              },
              {
                key: 'radiationExposure',
                label: 'Radiation Exposure',
                val: `${healthData.radiationExposure.value} mSv`,
                status: healthData.radiationExposure.status,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-[#18181b] border border-[#27272a] p-3 rounded-xl flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-200">{item.label}</div>
                  <div className="text-sm font-mono font-bold text-cyan-400">{item.val}</div>
                </div>
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                    item.status === 'green'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : item.status === 'yellow'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onSelectTab('dashboard')}
              className="w-full bg-[#18181b] hover:bg-[#27272a] text-cyan-400 border border-[#27272a] py-2.5 rounded-xl text-xs font-medium transition flex items-center justify-center gap-1.5"
            >
              View xEHR Dashboard <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-[#121214] border border-[#27272a] p-5 rounded-2xl shadow-xl space-y-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> Spaceflight Health Prompts
          </h4>
          <div className="space-y-2">
            {EMERGENCY_CDSS_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setAiInput(prompt.replace(/["“”«»]/g, ''));
                }}
                className="w-full text-left bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] p-2.5 rounded-xl text-xs text-slate-300 transition flex items-center justify-between"
              >
                <span>{prompt}</span>
                <ChevronRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

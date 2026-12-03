import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BiometricAuthScreen } from './components/auth/BiometricAuthScreen';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { NavigationTabs } from './components/layout/NavigationTabs';
import { IndicatorExplanationModal } from './components/modals/IndicatorExplanationModal';
import { ArGuidanceTab } from './components/tabs/ArGuidanceTab';
import { BehavioralTab } from './components/tabs/BehavioralTab';
import { BodyMapTab } from './components/tabs/BodyMapTab';
import { ConversationTab } from './components/tabs/ConversationTab';
import { DashboardTab } from './components/tabs/DashboardTab';
import { ImagingTab } from './components/tabs/ImagingTab';
import { ManualInputTab } from './components/tabs/ManualInputTab';
import { MedicationsTab } from './components/tabs/MedicationsTab';
import { SpaceWeatherTab } from './components/tabs/SpaceWeatherTab';
import { ZeroConsumableTab } from './components/tabs/ZeroConsumableTab';
import { INITIAL_HEALTH_DATA, INITIAL_MEDICATIONS } from './data/initialHealthData';
import { fetchCdssReply } from './services/geminiCdssService';
import {
  fetchNasaDonkiWeather,
  getInitialSpaceWeather,
} from './services/nasaDonkiService';
import { speakText, startOrToggleVoiceListening, stopSpeaking } from './services/speechService';
import {
  AccessibilityProfile,
  AiMessage,
  ArProcedureId,
  AuthStep,
  BehavioralLog,
  BodyRegionId,
  HealthDataMap,
  HealthIndicatorKey,
  ImagingMode,
  InputFormState,
  MedicationItem,
  SpaceWeatherSummary,
  TabId,
  ZeroConsumableMode,
} from './types/astraOrbit';
import {
  applyConversationalTelemetryCues,
  calculateReadinessScore,
  updateHealthIndicator,
} from './utils/healthMetrics';
import { exportMedicalReport } from './utils/reportExporter';

export default function App() {
  // Authentication & Biometric Scan State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authStep, setAuthStep] = useState<AuthStep>('login');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageText, setScanStageText] = useState(
    'Initializing 5D Quantum Resonance Array...'
  );
  const [crewName, setCrewName] = useState('Commander Alex Vance');
  const scanIntervalRef = useRef<number | null>(null);

  // Navigation & Location state
  const [activeTab, setActiveTab] = useState<TabId>('conversation');
  const [location, setLocation] = useState('Deep Space Transit');
  const [communicationDelay, setCommunicationDelay] = useState('18 minutes');

  // Gemini AI Agent Conversational Engine & Speech Recognition State
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const voiceEnabledRef = useRef(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);

  // Health data state (simulating FastAPI backend state & auto-filled by conversation)
  const [healthData, setHealthData] = useState<HealthDataMap>(INITIAL_HEALTH_DATA);

  // Medication Shelf state with RFID, Expiry & Radiation Potency tracking
  const [medications, setMedications] = useState<MedicationItem[]>(INITIAL_MEDICATIONS);

  // Guided Input Form state
  const [inputForm, setInputForm] = useState<InputFormState>({
    indicator: 'heartRate',
    value: '',
    notes: '',
  });
  const [formSubmittedMsg, setFormSubmittedMsg] = useState('');

  // Explain-before-diagnose modal state
  const [modalIndicator, setModalIndicator] = useState<HealthIndicatorKey | null>(null);

  // Interactive Body Map selected region state
  const [selectedBodyRegion, setSelectedBodyRegion] =
    useState<BodyRegionId>('cardiovascular');

  // New states for the 7 new requested capabilities
  const [arProcedure, setArProcedure] = useState<ArProcedureId>('ultrasound');
  const [zeroConsumableMode, setZeroConsumableMode] =
    useState<ZeroConsumableMode>('breath');
  const [imagingMode, setImagingMode] = useState<ImagingMode>('bone');
  const [behavioralLog, setBehavioralLog] = useState<BehavioralLog>({
    voiceStress: 'Low',
    facialFatigue: 'Moderate',
    isolationIndex: 'Stable',
  });

  // Inclusive Parastronaut / Crew Accessibility Profile
  const [accessibility, setAccessibility] = useState<AccessibilityProfile>({
    sensoryMode: 'standard',
    mobilityProfile: 'standard',
    largeText: false,
    visualAlertFlash: false,
    socketStatus: 'Nominal Fit',
  });

  // NASA DONKI Space Weather State
  const [spaceWeather, setSpaceWeather] = useState<SpaceWeatherSummary>(() =>
    getInitialSpaceWeather('Deep Space Transit')
  );
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  const loadSpaceWeather = async (forceRefresh = false, targetLocation = location) => {
    setIsLoadingWeather(true);
    try {
      const data = await fetchNasaDonkiWeather(targetLocation, forceRefresh);
      setSpaceWeather(data);
    } finally {
      setIsLoadingWeather(false);
    }
  };

  useEffect(() => {
    loadSpaceWeather(false, location);
  }, [location]);

  const handleUpdateAccessibility = (patch: Partial<AccessibilityProfile>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...patch };
      if (patch.sensoryMode === 'deafOrHardOfHearing') {
        voiceEnabledRef.current = false;
        setVoiceEnabled(false);
        stopSpeaking(setIsAiSpeaking);
      } else if (patch.sensoryMode === 'lowVision') {
        voiceEnabledRef.current = true;
        setVoiceEnabled(true);
      }
      return next;
    });
  };

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current !== null) {
        window.clearInterval(scanIntervalRef.current);
      }
    };
  }, []);

  const handleSpeak = (text: string) => {
    speakText(text, voiceEnabledRef.current, setIsAiSpeaking);
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabledRef.current;
    voiceEnabledRef.current = next;
    setVoiceEnabled(next);
    if (!next) {
      stopSpeaking(setIsAiSpeaking);
    } else {
      const lastAssistantMsg = [...aiMessages].reverse().find((m) => m.role === 'assistant');
      if (lastAssistantMsg) {
        speakText(lastAssistantMsg.text, true, setIsAiSpeaking);
      }
    }
  };

  // Edge-AI / Gemini CDSS Conversational Engine (Dr. Astra)
  const processAiMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const updatedMessages: AiMessage[] = [...aiMessages, { role: 'user', text: userText }];
    setAiMessages(updatedMessages);
    setAiInput('');
    setIsAiThinking(true);

    const lower = userText.toLowerCase();
    if (
      lower.includes('divorce') ||
      lower.includes('stressed') ||
      lower.includes('stress') ||
      lower.includes('anxious') ||
      lower.includes('anxiety') ||
      lower.includes('lonely') ||
      lower.includes('isolat') ||
      lower.includes('depressed') ||
      lower.includes('overwhelmed') ||
      lower.includes('conflict') ||
      lower.includes('sad')
    ) {
      setBehavioralLog({
        voiceStress: 'Elevated',
        facialFatigue: 'Moderate',
        isolationIndex: 'Support Flagged',
      });
    }

    const updatedHealth = applyConversationalTelemetryCues(userText, healthData);
    setHealthData(updatedHealth);

    try {
      const { reply } = await fetchCdssReply(updatedMessages, {
        crewName,
        location,
        communicationDelay,
        healthData: updatedHealth,
        medications,
        behavioralLog,
        accessibility,
        spaceWeather,
      });

      setAiMessages([...updatedMessages, { role: 'assistant', text: reply }]);
      handleSpeak(reply);
    } catch (err) {
      const fallbackReply = 'Local CDSS telemetry active. Stay calm and review your xEHR dashboard.';
      setAiMessages([...updatedMessages, { role: 'assistant', text: fallbackReply }]);
      handleSpeak(fallbackReply);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Toggle Web Speech API Recognition for Hands-Free Suit Voice Prompts
  const toggleVoiceListening = () => {
    startOrToggleVoiceListening({
      isListening,
      setIsListening,
      setAiInput,
      onTranscript: processAiMessage,
    });
  };

  const handleSendAiMessage = (e: React.FormEvent) => {
    e.preventDefault();
    processAiMessage(aiInput);
  };

  const handleRunRoutineCheckIn = () => {
    processAiMessage('Run my scheduled mission routine health check-in and tell me what measurements or countermeasures to take next.');
  };

  // Trigger 5D Full-Body Scan Biometric Authentication Flow
  const startBiometricScan = () => {
    if (scanIntervalRef.current !== null) {
      window.clearInterval(scanIntervalRef.current);
    }
    setAuthStep('scanning');
    setScanProgress(0);
    setScanStageText('Initiating Biometric Handshake & Retinal ID...');

    scanIntervalRef.current = window.setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          if (scanIntervalRef.current !== null) {
            window.clearInterval(scanIntervalRef.current);
            scanIntervalRef.current = null;
          }
          setAuthStep('complete');
          setTimeout(() => {
            setIsAuthenticated(true);
            setAiMessages([
              {
                role: 'assistant',
                text: `Hello ${crewName}. I am Dr. Astra in NASA HRP 5-Hazards Mode (${location}). I only help with astronaut health, stress, and exact medicines from the onboard drawer. Tell me your symptoms or ask a health question.`,
              },
            ]);
            handleSpeak(
              `Authentication successful. Welcome ${crewName}. Dr. Astra xEHR and autonomous CDSS online.`
            );
          }, 800);
          return 100;
        }
        const next = prev + 15;
        if (next > 30 && next <= 60)
          setScanStageText('Executing 5D Holographic Full-Body Resonance Scan...');
        else if (next > 60 && next <= 90)
          setScanStageText('Calibrating Exploration Electronic Health Record (xEHR)...');
        else if (next > 90)
          setScanStageText('Authentication Verified. Unlocking Dr. Astra Medical Suite.');
        return next;
      });
    }, 350);
  };

  useEffect(() => {
    if (location === 'Space Station (LEO)') setCommunicationDelay('0.5 seconds');
    else if (location === 'Lunar Base (Artemis)') setCommunicationDelay('2.6 seconds');
    else if (location === 'Lunar Rover') setCommunicationDelay('2.8 seconds');
    else setCommunicationDelay('35 minutes (Mars Transit - Earth Isolated)');
  }, [location]);

  const readinessScore = calculateReadinessScore(healthData);

  const adjustMedStock = (id: number, delta: number) => {
    setMedications((meds) =>
      meds.map((m) => {
        if (m.id === id) {
          const newStock = Math.max(0, m.stock + delta);
          return { ...m, stock: newStock };
        }
        return m;
      })
    );
  };

  const handleExportReport = () => {
    exportMedicalReport({
      crewName,
      location,
      readinessScore,
      communicationDelay,
      healthData,
      medications,
    });
  };

  const handleManualInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputForm.value) return;
    const val = parseFloat(inputForm.value);
    if (Number.isNaN(val)) return;
    const key = inputForm.indicator;
    setHealthData((prev) => updateHealthIndicator(prev, key, val));
    setFormSubmittedMsg(`Successfully logged ${key} = ${val}. xEHR status & readiness updated.`);
    setInputForm({ indicator: key, value: '', notes: '' });
    setTimeout(() => setFormSubmittedMsg(''), 4000);
  };

  if (!isAuthenticated) {
    return (
      <BiometricAuthScreen
        authStep={authStep}
        crewName={crewName}
        setCrewName={setCrewName}
        accessibility={accessibility}
        onUpdateAccessibility={handleUpdateAccessibility}
        scanProgress={scanProgress}
        scanStageText={scanStageText}
        onStartScan={startBiometricScan}
      />
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#09090b] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 ${
        accessibility.largeText ? 'a11y-large-text a11y-high-contrast' : ''
      }`}
    >
      <Header
        crewName={crewName}
        location={location}
        onLocationChange={setLocation}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        accessibility={accessibility}
        onUpdateAccessibility={handleUpdateAccessibility}
        onLogout={() => {
          stopSpeaking(setIsAiSpeaking);
          setIsAuthenticated(false);
          setAuthStep('login');
        }}
      />

      <NavigationTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        medications={medications}
        spaceWeather={spaceWeather}
      />

      {/* Main Container */}
      <main className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 relative">
        {formSubmittedMsg && (
          <div className="bg-emerald-950/60 border border-emerald-600/40 text-emerald-200 px-4 py-3 rounded-xl text-sm flex items-center justify-between shadow-lg animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{formSubmittedMsg}</span>
            </div>
            <button
              onClick={() => setFormSubmittedMsg('')}
              className="text-emerald-400 hover:text-emerald-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'conversation' && (
          <ConversationTab
            crewName={crewName}
            aiMessages={aiMessages}
            isAiThinking={isAiThinking}
            isAiSpeaking={isAiSpeaking}
            isListening={isListening}
            voiceEnabled={voiceEnabled}
            onToggleVoice={handleToggleVoice}
            onSpeakMessage={(text) => speakText(text, true, setIsAiSpeaking)}
            aiInput={aiInput}
            setAiInput={setAiInput}
            onSendAiMessage={handleSendAiMessage}
            onRunRoutineCheckIn={handleRunRoutineCheckIn}
            onToggleVoiceListening={toggleVoiceListening}
            healthData={healthData}
            spaceWeather={spaceWeather}
            onAskDrAstraWeather={() => {
              setActiveTab('conversation');
              processAiMessage(
                'Is it safe for a spacewalk based on today’s NASA DONKI weather, and what radiation steps should we follow?'
              );
            }}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardTab
            readinessScore={readinessScore}
            healthData={healthData}
            medications={medications}
            spaceWeather={spaceWeather}
            accessibility={accessibility}
            onSpeakText={(text) => speakText(text, true, setIsAiSpeaking)}
            onExportReport={handleExportReport}
            onSelectTab={setActiveTab}
            onOpenModal={setModalIndicator}
          />
        )}

        {activeTab === 'weather' && (
          <SpaceWeatherTab
            spaceWeather={spaceWeather}
            isLoadingWeather={isLoadingWeather}
            onRefreshWeather={() => loadSpaceWeather(true, location)}
            onAskDrAstraWeather={() => {
              setActiveTab('conversation');
              processAiMessage(
                'Is it safe for a spacewalk based on today’s NASA DONKI weather, and what radiation steps should we follow?'
              );
            }}
          />
        )}

        {activeTab === 'medications' && (
          <MedicationsTab medications={medications} onAdjustStock={adjustMedStock} />
        )}

        {activeTab === 'arGuidance' && (
          <ArGuidanceTab arProcedure={arProcedure} onSelectProcedure={setArProcedure} />
        )}

        {activeTab === 'zeroConsumable' && (
          <ZeroConsumableTab
            zeroConsumableMode={zeroConsumableMode}
            onSelectMode={setZeroConsumableMode}
          />
        )}

        {activeTab === 'imaging' && (
          <ImagingTab imagingMode={imagingMode} onSelectMode={setImagingMode} />
        )}

        {activeTab === 'behavioral' && <BehavioralTab behavioralLog={behavioralLog} />}

        {activeTab === 'bodymap' && (
          <BodyMapTab
            selectedBodyRegion={selectedBodyRegion}
            onSelectRegion={setSelectedBodyRegion}
            healthData={healthData}
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onSpeakText={(text) => speakText(text, true, setIsAiSpeaking)}
            onAskDrAstraAboutRegion={(regionName) => {
              setActiveTab('conversation');
              processAiMessage(`Check my ${regionName} health status and tell me what to watch for.`);
            }}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === 'input' && (
          <ManualInputTab
            inputForm={inputForm}
            setInputForm={setInputForm}
            healthData={healthData}
            onSubmitInput={handleManualInputSubmit}
          />
        )}
      </main>

      <IndicatorExplanationModal
        modalIndicator={modalIndicator}
        healthData={healthData}
        onClose={() => setModalIndicator(null)}
      />

      <Footer />
    </div>
  );
}

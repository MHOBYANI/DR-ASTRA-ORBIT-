export type AuthStep = 'login' | 'scanning' | 'complete';

export type TabId =
  | 'conversation'
  | 'dashboard'
  | 'weather'
  | 'medications'
  | 'arGuidance'
  | 'zeroConsumable'
  | 'imaging'
  | 'behavioral'
  | 'bodymap'
  | 'input';

export type HealthStatus = 'green' | 'yellow' | 'red';
export type HealthDrift = 'stable' | 'increasing' | 'declining';

export interface HealthIndicator {
  value: number;
  unit: string;
  status: HealthStatus;
  drift: HealthDrift;
  history: number[];
}

export type HealthIndicatorKey =
  | 'heartRate'
  | 'bloodPressure'
  | 'bloodGlucose'
  | 'bodyTemp'
  | 'radiationExposure'
  | 'boneDensityTScore'
  | 'sleepQuality'
  | 'moodScore';

export type HealthDataMap = Record<HealthIndicatorKey, HealthIndicator>;

export interface MedicationItem {
  id: number;
  name: string;
  dosage: string;
  stock: number;
  totalStock: number;
  expiry: string;
  potency: string;
  rfid: string;
  schedule: string;
  category: string;
  hint: string;
}

export interface AiMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface InputFormState {
  indicator: HealthIndicatorKey;
  value: string;
  notes: string;
}

export type BodyRegionId =
  | 'head'
  | 'eyes'
  | 'cardiovascular'
  | 'immune'
  | 'arms'
  | 'legs'
  | 'prosthetic';

export type SensoryAccessibilityMode =
  | 'standard'
  | 'deafOrHardOfHearing'
  | 'lowVision';

export type MobilityProfile =
  | 'standard'
  | 'lowerLimbProsthesis'
  | 'upperLimbProsthesis'
  | 'reducedGrip';

export interface AccessibilityProfile {
  sensoryMode: SensoryAccessibilityMode;
  mobilityProfile: MobilityProfile;
  largeText: boolean;
  visualAlertFlash: boolean;
  socketStatus: 'Nominal Fit' | 'Fluid-Shift Tightness' | 'Pressure Sore Risk';
}

export interface BodyRegionInfo {
  name: string;
  shortLabel: string;
  hazard: string;
  symptom: string;
  measure: string;
  action: string;
  relatedMetrics: HealthIndicatorKey[];
}

export interface IndicatorExplanation {
  title: string;
  hazard: string;
  text: string;
}

export type ArProcedureId = 'ultrasound' | 'chestTube' | 'dental';
export type ZeroConsumableMode = 'breath' | 'water';
export type ImagingMode = 'bone' | 'softTissue' | 'dental';

export interface BehavioralLog {
  voiceStress: string;
  facialFatigue: string;
  isolationIndex: string;
}

export interface DonkiFlareEvent {
  flrID: string;
  classType: string;
  peakTime: string;
  sourceLocation: string;
}

export interface DonkiSepEvent {
  sepID: string;
  eventTime: string;
}

export interface DonkiCmeEvent {
  activityID: string;
  startTime: string;
  note: string;
  speedKms?: number;
}

export interface DonkiGstEvent {
  gstID: string;
  startTime: string;
  maxKp: number;
}

export interface DonkiNotification {
  messageID: string;
  messageType: string;
  messageIssueTime: string;
  messageBody: string;
}

export interface SpaceWeatherSummary {
  riskLevel: HealthStatus;
  evaStatus: string;
  headline: string;
  guidance: string;
  flares: DonkiFlareEvent[];
  seps: DonkiSepEvent[];
  cmes: DonkiCmeEvent[];
  gsts: DonkiGstEvent[];
  notifications: DonkiNotification[];
  lastUpdated: string;
  source: 'nasa-donki' | 'cached-donki' | 'offline-fallback';
  keyMode: 'custom' | 'env' | 'demo';
  errorNote?: string;
}

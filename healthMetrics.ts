import {
  HealthDataMap,
  HealthDrift,
  HealthIndicator,
  HealthIndicatorKey,
  HealthStatus,
} from '../types/astraOrbit';

export function calculateReadinessScore(healthData: HealthDataMap): number {
  let score = 100;
  Object.values(healthData).forEach((item) => {
    if (item.status === 'yellow') score -= 8;
    if (item.status === 'red') score -= 18;
    if (item.drift === 'declining' || item.drift === 'increasing') score -= 5;
  });
  return Math.max(0, score);
}

export function evaluateIndicatorStatus(
  key: HealthIndicatorKey,
  value: number
): HealthStatus {
  switch (key) {
    case 'heartRate':
      if (value < 45 || value > 120) return 'red';
      if (value < 55 || value > 100) return 'yellow';
      return 'green';
    case 'bloodPressure':
      if (value < 85 || value > 150) return 'red';
      if (value < 95 || value > 135) return 'yellow';
      return 'green';
    case 'bloodGlucose':
      if (value < 60 || value > 180) return 'red';
      if (value < 70 || value > 130) return 'yellow';
      return 'green';
    case 'bodyTemp':
      if (value < 35.0 || value >= 39.0) return 'red';
      if (value < 36.0 || value >= 37.6) return 'yellow';
      return 'green';
    case 'radiationExposure':
      if (value >= 100) return 'red';
      if (value >= 35) return 'yellow';
      return 'green';
    case 'boneDensityTScore':
      if (value <= -2.5) return 'red';
      if (value <= -1.0) return 'yellow';
      return 'green';
    case 'sleepQuality':
      if (value < 6.0) return 'red';
      if (value < 7.0) return 'yellow';
      return 'green';
    case 'moodScore':
      if (value <= 3) return 'red';
      if (value <= 5) return 'yellow';
      return 'green';
    default:
      return 'green';
  }
}

export function computeDrift(
  key: HealthIndicatorKey,
  previousValue: number,
  newValue: number
): HealthDrift {
  const delta = newValue - previousValue;
  const threshold = key === 'bodyTemp' || key === 'boneDensityTScore' ? 0.1 : 1;
  if (Math.abs(delta) < threshold) return 'stable';

  if (key === 'radiationExposure' || key === 'bodyTemp') {
    return delta > 0 ? 'increasing' : 'stable';
  }
  if (key === 'boneDensityTScore' || key === 'sleepQuality' || key === 'moodScore') {
    return delta < 0 ? 'declining' : 'stable';
  }
  return delta > 0 ? 'increasing' : 'declining';
}

export function updateHealthIndicator(
  prev: HealthDataMap,
  key: HealthIndicatorKey,
  newValue: number
): HealthDataMap {
  const current: HealthIndicator = prev[key];
  const roundedValue = Math.round(newValue * 100) / 100;
  const status = evaluateIndicatorStatus(key, roundedValue);
  const drift = computeDrift(key, current.value, roundedValue);
  return {
    ...prev,
    [key]: {
      ...current,
      value: roundedValue,
      status,
      drift,
      history: [...current.history.slice(1), roundedValue],
    },
  };
}

export function applyConversationalTelemetryCues(
  userText: string,
  prev: HealthDataMap
): HealthDataMap {
  const lower = userText.toLowerCase();
  let next = prev;

  if (
    lower.includes('temp') ||
    lower.includes('fever') ||
    lower.includes('chills')
  ) {
    const matchNum = userText.match(/(3[4-9](\.\d+)?|4[0-2](\.\d+)?)/);
    if (matchNum || lower.includes('fever') || lower.includes('chills')) {
      const temp = matchNum ? parseFloat(matchNum[0]) : 38.1;
      next = updateHealthIndicator(next, 'bodyTemp', temp);
    }
  }

  if (
    (lower.includes('sleep') || lower.includes('slept')) &&
    /\d/.test(userText)
  ) {
    const matchNum = userText.match(/(\d+(\.\d+)?)/);
    if (matchNum) {
      next = updateHealthIndicator(next, 'sleepQuality', parseFloat(matchNum[0]));
    }
  }

  if (
    (lower.includes('heart rate') || lower.includes('bpm') || lower.includes('pulse')) &&
    /\d/.test(userText)
  ) {
    const matchNum = userText.match(/(\d+)/);
    if (matchNum) {
      next = updateHealthIndicator(next, 'heartRate', parseInt(matchNum[0], 10));
    }
  }

  if (
    (lower.includes('blood pressure') || lower.includes('mmhg')) &&
    /\d/.test(userText)
  ) {
    const matchNum = userText.match(/(\d{2,3})/);
    if (matchNum) {
      next = updateHealthIndicator(next, 'bloodPressure', parseInt(matchNum[0], 10));
    }
  }

  if (
    (lower.includes('blood sugar') || lower.includes('glucose') || lower.includes('mg/dl')) &&
    /\d/.test(userText)
  ) {
    const matchNum = userText.match(/(\d{2,3})/);
    if (matchNum) {
      next = updateHealthIndicator(next, 'bloodGlucose', parseInt(matchNum[0], 10));
    }
  }

  if (
    lower.includes('divorce') ||
    lower.includes('stressed') ||
    lower.includes('anxious') ||
    lower.includes('lonely') ||
    lower.includes('depressed') ||
    lower.includes('overwhelmed') ||
    lower.includes('sad')
  ) {
    next = updateHealthIndicator(next, 'moodScore', 4);
  }

  return next;
}

import {
  BodyRegionId,
  BodyRegionInfo,
  HealthIndicatorKey,
  IndicatorExplanation,
} from '../types/astraOrbit';

export const INDICATOR_EXPLANATIONS: Record<HealthIndicatorKey, IndicatorExplanation> = {
  heartRate: {
    title: 'Heart Rate & Cardiovascular Drift',
    hazard: 'Altered Gravity & Fluid Shifts',
    text: 'In microgravity, fluids shift upward toward the head and chest, causing the heart to adapt. Monitoring resting heart rate prevents cardiovascular deconditioning and orthostatic intolerance upon return to planetary gravity.',
  },
  bloodPressure: {
    title: 'Blood Pressure Monitoring',
    hazard: 'Distance from Earth & Isolated Environment',
    text: 'Elevated or suppressed blood pressure can result from chronic physical stress, radiation vascular stiffness, or fluid redistribution. Regular check-ins ensure prompt countermeasures.',
  },
  bloodGlucose: {
    title: 'Blood Glucose Stability',
    hazard: 'Hostile Closed Environment & Diet',
    text: 'Spaceflight altered metabolism and packaged ration diets can impact insulin sensitivity. Keeping glucose in target range protects long-term metabolic health.',
  },
  bodyTemp: {
    title: 'Core Body Temperature',
    hazard: 'Hostile Closed Environment (HVAC anomalies)',
    text: 'Slight elevations in core temperature can be an early indicator of immune response, sub-clinical infection, or cabin thermal regulation failure.',
  },
  radiationExposure: {
    title: 'Cumulative Radiation Dosage',
    hazard: 'Space Radiation (Galactic Cosmic Rays & Solar Flares)',
    text: "Beyond Earth's magnetosphere, radiation is hundreds of times stronger than on Earth. Tracking cumulative mSv prevents acute radiation sickness and long-term DNA damage risks.",
  },
  boneDensityTScore: {
    title: 'Bone Mineral Density Drift',
    hazard: 'Altered Gravity (1% monthly loss without countermeasures)',
    text: 'Without skeletal load in space, osteoclasts break down bone faster than osteoblasts build it. Tracking T-score drift ensures daily resistive exercise and bisphosphonate/calcium protocols are effective.',
  },
  sleepQuality: {
    title: 'Circadian Sleep Quality',
    hazard: 'Isolation, Confinement & 16 Sunrises/Day',
    text: 'Artificial lighting cycles and microgravity physiology disrupt melatonin production. Poor sleep impairs physical motor recovery and cognitive response during EVA.',
  },
  moodScore: {
    title: 'Behavioral & Physiological Resilience',
    hazard: 'Closed Environment & Sensory Confinement',
    text: 'Tracking physical fatigue and restorative sleep ensures the central nervous system remains fully operational during orbital maneuvers.',
  },
};

export const BODY_REGIONS: Record<BodyRegionId, BodyRegionInfo> = {
  head: {
    name: 'Head, Brain & Inner Ear (Sleep / Balance)',
    shortLabel: 'Head / Brain',
    hazard: 'Isolation, Radiation & Altered Gravity',
    symptom: 'Headache, brain tiredness, dizzy feelings, space motion sickness, broken sleep',
    measure: 'Sleep duration tracker, reaction-time test, core temperature, and cabin CO2 check',
    action: 'Check cabin CO2, dim blue lights 1 hour before sleep, and review Melatonin 3 mg on the Med Shelf.',
    relatedMetrics: ['sleepQuality', 'moodScore', 'bodyTemp'],
  },
  eyes: {
    name: 'Eyes & Optic Nerve (SANS Vision Check)',
    shortLabel: 'Eyes (SANS)',
    hazard: 'Gravity Fields (Fluid Shift Into Head)',
    symptom: 'Blurry near vision, eye pressure, flattened back of eye (SANS — Spaceflight-Associated Neuro-ocular Syndrome)',
    measure: 'AI Imaging eye OCT scan, near-vision chart, and blood pressure reading',
    action: 'Drink 2 cups of water if dehydrated, check blood pressure, run an AI Imaging eye scan, and report blurry vision.',
    relatedMetrics: ['bloodPressure', 'radiationExposure'],
  },
  cardiovascular: {
    name: 'Chest, Heart & Lungs',
    shortLabel: 'Chest / Heart',
    hazard: 'Gravity Fields & Hostile Closed Environments',
    symptom: 'Puffy face, stuffy nose, fast or skipped heartbeats, chest tightness, dizzy when standing',
    measure: 'Heart rate monitor, blood pressure arm cuff at heart level, and heart trace (ECG)',
    action: 'Rest 5 minutes, log pulse and blood pressure, hydrate well, and run lower-body negative pressure if scheduled.',
    relatedMetrics: ['heartRate', 'bloodPressure'],
  },
  immune: {
    name: 'Abdomen, Stomach & Immune System',
    shortLabel: 'Abdomen / Immune',
    hazard: 'Hostile Closed Environments & Isolation Stress',
    symptom: 'Stomach upset, food boredom, blood sugar shifts, skin rash, or old sleeping viruses waking up',
    measure: 'Zero-Consumable Breath VOC scan, blood sugar check, temperature, and skin check',
    action: 'Take Multivitamin Formula-S with lunch, drink small sips of water, and sanitize personal cabin surfaces.',
    relatedMetrics: ['bloodGlucose', 'bodyTemp'],
  },
  arms: {
    name: 'Arms, Shoulders & Spacesuit Joints',
    shortLabel: 'Arms / Joints',
    hazard: 'Hostile Closed Environments & Gravity Fields',
    symptom: 'Shoulder or wrist strain, suit rubbing sores, or post-spacewalk joint pain (watch for decompression sickness)',
    measure: 'Skin check for redness/blisters, joint movement test, and oxygen check after spacewalks',
    action: 'Pad suit rub points, rest sore tendons, and contact Flight Surgeon immediately if joint pain starts after a spacewalk.',
    relatedMetrics: ['boneDensityTScore', 'radiationExposure'],
  },
  legs: {
    name: 'Legs, Spine & Bone Density',
    shortLabel: 'Legs / Bones',
    hazard: 'Gravity Fields (1–1.5% Monthly Bone Loss)',
    symptom: 'Shrinking calf muscles, weak leg strength, lower back ache, and thinning bones',
    measure: 'ARED resistive exercise log, calf tape measure, and AI Imaging Bone Fracture Scan',
    action: 'Complete 2.5 hours of daily resistance & cardio exercise and take Calcium 600 mg + Vitamin D3 1000 IU with breakfast.',
    relatedMetrics: ['boneDensityTScore'],
  },
  prosthetic: {
    name: 'Prosthetic Socket & Residual Limb (Parastronaut Care)',
    shortLabel: 'Prosthetic / Limb',
    hazard: 'Gravity Fields (Fluid Shift Volume Change) & Hostile Closed Environments (Suit Friction)',
    symptom: 'Socket feeling tight or loose from space fluid shifts, skin redness, rubbing sores, or phantom limb pain',
    measure: 'Daily residual limb skin check, liner fit check, socket volume pad count, and modified ARED workout log',
    action: 'Remove prosthetic liner to inspect skin for redness, adjust spacer socks for microgravity limb-volume change, and clean liner with sterile wipes.',
    relatedMetrics: ['boneDensityTScore', 'bodyTemp', 'moodScore'],
  },
};

export const EMERGENCY_CDSS_PROMPTS: string[] = [
  '“Is it safe for a spacewalk based on today’s NASA DONKI weather?”',
  '“What are the 5 spaceflight hazards affecting my current vitals?”',
  '“How do I perform a blood pressure and glucose self-exam in space?”',
  '“When should I alert Flight Surgeons on Earth vs. self-treat?”',
  '“Severe headache and visual blurriness during mission.”',
];

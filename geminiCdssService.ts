import {
  AccessibilityProfile,
  AiMessage,
  BehavioralLog,
  HealthDataMap,
  MedicationItem,
  SpaceWeatherSummary,
} from '../types/astraOrbit';
import { calculateReadinessScore } from '../utils/healthMetrics';

export interface CdssContext {
  crewName: string;
  location: string;
  communicationDelay: string;
  healthData: HealthDataMap;
  medications: MedicationItem[];
  behavioralLog: BehavioralLog;
  accessibility?: AccessibilityProfile;
  spaceWeather?: SpaceWeatherSummary;
}

const OUT_OF_SCOPE_RESPONSE =
  'I can only help with astronaut health, spaceflight medical monitoring, and stress-related well-being under NASA HRP 5-Hazards Mode. If your question relates to your health, symptoms, stress, sleep, nutrition, or mission performance, please rephrase it and I will help.';

const SYSTEM_PROMPT = `You are Dr. Astra Edge-AI CDSS Agent operating in NASA HRP 5-Hazards Mode for astronauts on space missions.

Keep EVERY answer SIMPLE, SHORT, and STRAIGHTFORWARD (6th-to-8th grade plain English):
- Use short sentences. Say "throw up" not "emesis", "passing out" not "syncope", "swelling" not "edema", "dizzy" not "vertiginous".
- Frame concerns with NASA's 5 Hazards: Space Radiation, Isolation and Confinement, Distance from Earth, Gravity Fields, and Hostile Closed Environments.
- Never give a certain diagnosis—use "most likely" or "could be".
- Give exact onboard drawer medicine doses when helpful (drug, strength, dose, max per day, 1 short caution), or say "none needed" / "not in drawer, contact flight surgeon for authorization".
- Keep each line to 1 short sentence so an astronaut can read the whole answer in seconds.
- If life-threatening, start with "⚠️ URGENT: Contact the flight surgeon right away and run the emergency checklist."
- For stress, poor sleep, or isolation distress, respond kindly with simple steps (breathing, light schedule, private family call, lighter tasks).
- SCOPE GUARDRAIL: Only answer astronaut health, space medicine, and mission stress questions. For anything else, reply ONLY with:
"${OUT_OF_SCOPE_RESPONSE}"

Use this clean, short format for health replies:
**Likely cause:** [1 short line + hazard]
**What to do:** [2-3 short steps]
**Medicine:** [exact drug, dose, max/day, caution — or "none needed" / "not in drawer"]
**Watch out for:** [key warning signs]
**DO THIS NOW:** [1 clear action]`;

function formatSimpleReply(params: {
  urgent?: boolean;
  likely: string;
  steps: string;
  medicine: string;
  watchFor: string;
  doThisNow: string;
}): string {
  const prefix = params.urgent
    ? '⚠️ URGENT: Contact the flight surgeon right away and run the emergency checklist.\n\n'
    : '';
  return `${prefix}**Likely cause:** ${params.likely}
**What to do:** ${params.steps}
**Medicine:** ${params.medicine}
**Watch out for:** ${params.watchFor}
**DO THIS NOW:** ${params.doThisNow}`;
}

function generateLocalCdssReply(userText: string, ctx: CdssContext): string {
  const lower = userText.toLowerCase().trim();
  const readiness = calculateReadinessScore(ctx.healthData);

  // 1. Greeting
  if (/^(hi|hello|hey|good morning|good evening|greetings)\b[.!?\s]*$/.test(lower)) {
    return `Hello ${ctx.crewName}. I am Dr. Astra in NASA HRP 5-Hazards Mode (${ctx.location}). I only help with astronaut health, stress, and exact medicines from the onboard drawer. Tell me how you feel or what symptom you have.`;
  }

  // 2. URGENT: Chest pain / heart / chest tube
  if (
    lower.includes('chest pain') ||
    lower.includes('angina') ||
    lower.includes('heart attack') ||
    lower.includes('chest tube') ||
    lower.includes('thoracostomy') ||
    lower.includes('collapsed lung') ||
    (lower.includes('chest') && (lower.includes('pain') || lower.includes('tight') || lower.includes('pressure')))
  ) {
    return formatSimpleReply({
      urgent: true,
      likely: 'Most likely heart strain, a collapsed lung, or a sore chest muscle (linked to Gravity Fields and Hostile Closed Environments).',
      steps: '1. Stop all work and sit still. 2. Check cabin oxygen and carbon dioxide. 3. Check your pulse and blood pressure.',
      medicine: 'Emergency heart pills are not in the standard drawer—contact flight surgeon for authorization and use the emergency checklist.',
      watchFor: 'Pain moving to your arm or jaw, trouble breathing, cold sweat, or feeling like passing out.',
      doThisNow: 'Stop moving, call the flight surgeon right away, and run the emergency chest checklist.',
    });
  }

  // 3. URGENT: Allergy / Anaphylaxis / Trouble breathing
  if (
    lower.includes('anaphylaxis') ||
    lower.includes('allergic') ||
    lower.includes('allergy') ||
    lower.includes('hives') ||
    lower.includes('swelling') ||
    lower.includes('throat closing') ||
    lower.includes('shortness of breath') ||
    lower.includes('breathless') ||
    lower.includes("can't breathe")
  ) {
    const isSevere =
      lower.includes('anaphylaxis') ||
      lower.includes('throat') ||
      lower.includes('breath') ||
      lower.includes('swelling');
    return formatSimpleReply({
      urgent: isSevere,
      likely: isSevere
        ? 'Most likely a strong allergic reaction to food, cargo, or cabin dust (Hostile Closed Environments).'
        : 'Most likely a mild allergy to cabin dust, food, or cargo (Hostile Closed Environments).',
      steps: '1. Move away from the food, cargo, or dust. 2. Sit upright. 3. Check your breathing and blood pressure.',
      medicine: isSevere
        ? 'An epinephrine shot is not in the daily drawer—use the emergency allergy kit and contact flight surgeon for authorization.'
        : 'Cetirizine 10 mg: take 1 tablet by mouth once a day (max 1 tablet/day for 7 days). Caution: may make you sleepy.',
      watchFor: 'Swollen lips or throat, wheezing, hoarse voice, or feeling like passing out.',
      doThisNow: isSevere
        ? 'Call the flight surgeon right away and open the emergency allergy kit.'
        : 'Step away from the trigger and take 1 cetirizine 10 mg tablet by mouth.',
    });
  }

  // 4. URGENT: Decompression sickness (DCS) & Hypoxia after EVA
  if (
    lower.includes('decompression') ||
    lower.includes('dcs') ||
    lower.includes('bends') ||
    lower.includes('hypoxia') ||
    lower.includes('mottling') ||
    lower.includes('after eva') ||
    lower.includes('post-eva') ||
    (lower.includes('eva') && (lower.includes('joint') || lower.includes('confusion') || lower.includes('numb')))
  ) {
    return formatSimpleReply({
      urgent: true,
      likely: 'Most likely decompression sickness (gas bubbles from pressure drop) or low oxygen after your spacewalk (Hostile Closed Environments).',
      steps: '1. Put on 100% pure oxygen right away. 2. Sit still and do not rub the sore joint. 3. Check suit pressure and oxygen.',
      medicine: 'Pure oxygen is the fix—no pill in the drawer clears gas bubbles. Contact flight surgeon for authorization.',
      watchFor: 'Confusion, numb arms or legs, spotted skin, blurry vision, or trouble breathing.',
      doThisNow: 'Breathe 100% oxygen right now, call the flight surgeon, and run the decompression sickness checklist.',
    });
  }

  // 5. Headache / Blurry vision (SANS)
  if (
    lower.includes('headache') ||
    lower.includes('blur') ||
    lower.includes('vision') ||
    lower.includes('eye') ||
    lower.includes('sans') ||
    lower.includes('papilledema') ||
    lower.includes('intracranial')
  ) {
    return formatSimpleReply({
      likely: 'Most likely SANS (fluid shifting up into your head pressing on your eyes) or high cabin carbon dioxide (Gravity Fields and Hostile Closed Environments).',
      steps: '1. Check cabin carbon dioxide and turn up air fans. 2. Drink 2 cups of water. 3. Check your blood pressure and rest your eyes in dim light.',
      medicine: 'Ibuprofen 400 mg: take 1 tablet by mouth every 8 hours as needed (max 3 tablets/day, up to 3 days). Take with food; stop if stomach hurts.',
      watchFor: 'Sudden vision loss, throwing up over and over, or severe confusion.',
      doThisNow: 'Check cabin carbon dioxide right now, drink 2 cups of water, and check your blood pressure.',
    });
  }

  // 6. Space Radiation / NASA DONKI Space Weather / Solar flare / Spacewalk safety
  if (
    lower.includes('radiation') ||
    lower.includes('solar flare') ||
    lower.includes('msv') ||
    lower.includes('weather') ||
    lower.includes('donki') ||
    lower.includes('cme') ||
    lower.includes('sep') ||
    lower.includes('geomagnetic') ||
    lower.includes('spacewalk') ||
    lower.includes('eva safe') ||
    lower.includes('safe for a spacewalk')
  ) {
    const sw = ctx.spaceWeather;
    const isUrgent =
      ctx.healthData.radiationExposure.value >= 100 ||
      sw?.riskLevel === 'red' ||
      lower.includes('throw up') ||
      lower.includes('vomit');
    const weatherLine = sw
      ? `NASA DONKI Space Weather (${sw.source === 'nasa-donki' ? 'LIVE' : 'local'}): ${sw.evaStatus}. ${sw.headline}`
      : `Current radiation badge is ${ctx.healthData.radiationExposure.value} mSv.`;

    return formatSimpleReply({
      urgent: isUrgent,
      likely: `${weatherLine} Hazard: Space Radiation & Distance from Earth (badge: ${ctx.healthData.radiationExposure.value} mSv).`,
      steps:
        sw?.riskLevel === 'red'
          ? '1. Cancel outside spacewalks right away. 2. Move into the water-walled radiation shelter. 3. Check your radiation badge every 15 minutes.'
          : sw?.riskLevel === 'yellow'
          ? '1. Keep any spacewalk short and wear your radiation badge. 2. Keep the storm shelter ready. 3. Watch the Space Weather tab for new flares.'
          : '1. Space weather is currently calm, so routine spacewalks are safe. 2. Keep wearing your radiation badge and log your daily total in Manual Input.',
      medicine:
        sw?.riskLevel === 'red' || ctx.healthData.radiationExposure.value >= 100
          ? 'Potassium iodide 65 mg: take 1 tablet by mouth once a day ONLY if the solar flare checklist orders it (max 1/day). Caution: skip if allergic to iodine.'
          : 'None needed right now (keep Potassium iodide 65 mg ready in the drawer in case a solar particle storm starts).',
      watchFor: 'Feeling sick to your stomach, throwing up, red skin, or dose hitting 100 mSv.',
      doThisNow:
        sw?.riskLevel === 'red'
          ? 'Move into the shielded radiation shelter right now and pause all spacewalks.'
          : 'Check the Space Weather tab for the latest NASA DONKI flare feed and log your radiation badge total.',
    });
  }

  // 7. Heart rate / Blood pressure / Passing out
  if (
    lower.includes('palpitation') ||
    lower.includes('arrhythmia') ||
    lower.includes('orthostatic') ||
    lower.includes('syncope') ||
    lower.includes('faint') ||
    lower.includes('passing out') ||
    lower.includes('swelling') ||
    lower.includes('edema') ||
    lower.includes('heart') ||
    lower.includes('bpm') ||
    lower.includes('pulse') ||
    lower.includes('blood pressure') ||
    lower.includes('bp')
  ) {
    return formatSimpleReply({
      likely: `Most likely low-gravity fluid shift or mild dehydration (Gravity Fields — pulse ${ctx.healthData.heartRate.value} bpm, blood pressure ${ctx.healthData.bloodPressure.value} mmHg).`,
      steps: '1. Sit still for 5 minutes. 2. Check your pulse and blood pressure with the cuff at heart level. 3. Drink water slowly.',
      medicine: 'Oral rehydration salts: mix 1 packet in 1 liter of water and sip slowly (max 2 liters/day for 2 days). Do not take heart pills without flight surgeon approval.',
      watchFor: 'Chest pain, passing out, trouble breathing, pulse over 120 or under 45, or blood pressure over 150 or under 85.',
      doThisNow: 'Sit down for 5 minutes, log a fresh blood pressure reading, and drink water.',
    });
  }

  // 8. Dizzy / Space motion sickness / Nausea / Throwing up
  if (
    lower.includes('dizz') ||
    lower.includes('vertigo') ||
    lower.includes('motion sickness') ||
    lower.includes('balance') ||
    lower.includes('gait') ||
    lower.includes('coordination') ||
    lower.includes('spinning') ||
    lower.includes('throw up') ||
    lower.includes('nausea') ||
    lower.includes('vomit')
  ) {
    return formatSimpleReply({
      likely: 'Most likely space motion sickness from your inner ear adjusting to low gravity (Gravity Fields).',
      steps: '1. Keep your head still and stare at one fixed spot. 2. Pause piloting or spacewalks. 3. Check cabin carbon dioxide and sip water slowly.',
      medicine: 'Ondansetron 4 mg: take 1 tablet under your tongue every 8 hours as needed (max 3 tablets/day for 3 days). Caution: may cause mild headache; stop if rash starts.',
      watchFor: 'Slurred speech, double vision, one-sided weakness, or throwing up all liquids for 12 hours.',
      doThisNow: 'Keep your head still, stop precision tasks, and check cabin carbon dioxide.',
    });
  }

  // 9. Fever / Cold / Cough / Weak immune system / Sleeping viruses
  if (
    lower.includes('fever') ||
    lower.includes('temp') ||
    lower.includes('chills') ||
    lower.includes('virus') ||
    lower.includes('ebv') ||
    lower.includes('vzv') ||
    lower.includes('cmv') ||
    lower.includes('hsv') ||
    lower.includes('shingles') ||
    lower.includes('cold sore') ||
    lower.includes('cough') ||
    lower.includes('sore throat') ||
    lower.includes('congestion') ||
    lower.includes('immune') ||
    lower.includes('infection') ||
    lower.includes('flu')
  ) {
    return formatSimpleReply({
      likely: `Most likely an old sleeping virus waking up (like cold sores or shingles) or a cabin cold spreading in shared air (Hostile Closed Environments & Isolation — temp ${ctx.healthData.bodyTemp.value}°C).`,
      steps: '1. Log your temperature in Manual Input. 2. Wear a mask around crewmates and wipe shared handles. 3. Drink fluids and rest.',
      medicine: 'Ibuprofen 400 mg: take 1 tablet by mouth every 8 hours for fever (max 3/day for 3 days; take with food). For confirmed bacterial infection only, azithromycin 500 mg: 1 tablet/day for 3 days—confirm with flight surgeon first.',
      watchFor: 'Fever 39.0°C or higher, trouble breathing, blisters near your eye, or other crewmates getting sick.',
      doThisNow: 'Log your temperature in Manual Input and put on a mask if coughing.',
    });
  }

  // 10. Skin rash / Dryness / Suit rubbing
  if (
    lower.includes('skin') ||
    lower.includes('rash') ||
    lower.includes('itch') ||
    lower.includes('dryness') ||
    lower.includes('abrasion') ||
    lower.includes('blister') ||
    lower.includes('dermatitis') ||
    lower.includes('wound')
  ) {
    return formatSimpleReply({
      likely: 'Most likely dry cabin air, suit rubbing, or mild skin irritation (Hostile Closed Environments).',
      steps: '1. Wash gently with clean wipes and pat dry. 2. Pad any spot where your suit rubs. 3. Do not scratch.',
      medicine: 'For itching, cetirizine 10 mg: take 1 tablet by mouth once a day (max 1/day for 7 days; may cause sleepiness). Skin cream is not in the daily drawer—check the wound kit checklist.',
      watchFor: 'Redness spreading fast, warm pus, fever, or painful blisters in a stripe.',
      doThisNow: 'Clean the skin with sterile wipes and pad any suit rub points.',
    });
  }

  // 11. Prosthetic Socket, Residual Limb, Phantom Limb Pain (Parastronaut Care)
  if (
    lower.includes('prosthe') ||
    lower.includes('socket') ||
    lower.includes('residual') ||
    lower.includes('stump') ||
    lower.includes('phantom') ||
    lower.includes('liner') ||
    lower.includes('parastronaut')
  ) {
    return formatSimpleReply({
      likely:
        'Most likely microgravity fluid shifts changing residual limb size, suit/socket rubbing, or nerve-ending phantom limb pain (Gravity Fields & Hostile Closed Environments).',
      steps:
        '1. Take off the prosthetic socket and check skin for red spots or blisters. 2. Add or remove spacer socks so the liner fits snugly without pinching. 3. Clean the liner with sterile wipes and use adapted resistive exercise straps.',
      medicine:
        'Ibuprofen 400 mg: take 1 tablet by mouth every 8 hours as needed for socket soreness (max 3/day for 3 days; take with food). Nerve pain pills for phantom pain are not in the daily drawer—contact flight surgeon for authorization.',
      watchFor: 'Open skin sores, warm swelling, pus, fever, or numbness/blue skin at the limb end.',
      doThisNow:
        'Remove the socket to inspect your skin right now and update your Socket Fit status on the 2D/3D Body Map tab.',
    });
  }

  // 12. Bone / Muscle / Joint / Back pain / Toothache
  if (
    lower.includes('bone') ||
    lower.includes('muscle') ||
    lower.includes('atrophy') ||
    lower.includes('tendon') ||
    lower.includes('joint') ||
    lower.includes('back pain') ||
    lower.includes('fracture') ||
    lower.includes('sprain') ||
    lower.includes('ared') ||
    lower.includes('dental') ||
    lower.includes('tooth') ||
    lower.includes('molar')
  ) {
    const isDental = lower.includes('dental') || lower.includes('tooth') || lower.includes('molar');
    return formatSimpleReply({
      likely: isDental
        ? 'Most likely a cavity, cracked filling, or sinus pressure from fluids in your head (Gravity Fields).'
        : `Most likely a workout strain or low-gravity back stretch (Gravity Fields — bone T-score ${ctx.healthData.boneDensityTScore.value} SD).`,
      steps: isDental
        ? '1. Rinse with warm clean salt water. 2. Run a Dental Abscess Scan in AI Imaging. 3. Chew on the other side.'
        : '1. Stop heavy exercise on the sore spot. 2. Run a Bone Fracture Scan in AI Imaging. 3. Keep up daily Calcium + Vitamin D3.',
      medicine: 'Ibuprofen 400 mg: take 1 tablet by mouth every 8 hours for pain (max 3/day for 3 days; take with food). Daily bone pill: Calcium 600 mg + Vitamin D3 1000 IU, 1 tablet once daily with breakfast.',
      watchFor: isDental
        ? 'Swollen face or neck, fever, or trouble swallowing.'
        : 'Bent bone, numbness, or unable to move the arm or leg.',
      doThisNow: isDental
        ? 'Rinse with warm salt water and run a Dental Abscess Scan in AI Imaging.'
        : 'Rest the sore area and run a Bone Fracture Scan in AI Imaging.',
    });
  }

  // 12. Nutrition / GI / Blood sugar
  if (
    lower.includes('nutrition') ||
    lower.includes('menu fatigue') ||
    lower.includes('appetite') ||
    lower.includes('weight loss') ||
    lower.includes('diarrhea') ||
    lower.includes('stomach') ||
    lower.includes('gut') ||
    lower.includes('glucose') ||
    lower.includes('blood sugar') ||
    lower.includes('diet') ||
    lower.includes('hungry')
  ) {
    return formatSimpleReply({
      likely: `Most likely food boredom, slower stomach movement, or blood sugar shifts from space meals (Hostile Closed Environments & Isolation — blood sugar ${ctx.healthData.bloodGlucose.value} mg/dL).`,
      steps: '1. Log your blood sugar in Manual Input (target 70 to 130 mg/dL). 2. Drink small sips of water often. 3. Pick different food flavors and eat small protein snacks.',
      medicine: 'Multivitamin Formula-S: 1 tablet by mouth once daily with your mid-day meal (take with food). For loose stools, mix 1 packet oral rehydration salts in 1 liter water (max 2 liters/day).',
      watchFor: 'Blood sugar under 60 or over 180, throwing up water for 12 hours, or sharp belly pain.',
      doThisNow: 'Log a blood sugar reading in Manual Input and drink a glass of water with a snack.',
    });
  }

  // 13. Stress / Isolation / Sleep / Mood / Personal distress
  if (
    lower.includes('stress') ||
    lower.includes('stressed') ||
    lower.includes('anxious') ||
    lower.includes('anxiety') ||
    lower.includes('mood') ||
    lower.includes('depress') ||
    lower.includes('sad') ||
    lower.includes('lonely') ||
    lower.includes('loneliness') ||
    lower.includes('isolat') ||
    lower.includes('conflict') ||
    lower.includes('argument') ||
    lower.includes('divorce') ||
    lower.includes('breakup') ||
    lower.includes('marriage') ||
    lower.includes('family') ||
    lower.includes('overwhelmed') ||
    lower.includes('sleep') ||
    lower.includes('insomnia') ||
    lower.includes('fatigue') ||
    lower.includes('tired') ||
    lower.includes('circadian')
  ) {
    return formatSimpleReply({
      likely: `Mission stress, isolation, and a shifted body clock from living far from home (Isolation, Distance from Earth, and Hostile Closed Environments — sleep ${ctx.healthData.sleepQuality.value} hrs, mood ${ctx.healthData.moodScore.value}/10).`,
      steps: '1. Take a 15-minute break and breathe slowly (4 seconds in, 4 hold, 4 out). 2. Dim blue lights 1 hour before bed and use bright light at wake-up. 3. Record a private family message, lighten non-urgent tasks, or talk calmly with a crewmate.',
      medicine: 'Melatonin 3 mg: take 1 tablet by mouth 30 minutes before sleep if needed (max 1/day for 7 days). Caution: do not take before a spacewalk; only 5 left in drawer, so dim lights first.',
      watchFor: 'Thoughts of self-harm, panic stopping safe work, or 2+ days with almost no sleep.',
      doThisNow: 'Pause non-urgent tasks for 15 minutes of slow breathing and log your sleep and mood in Manual Input.',
    });
  }

  // 14. General Health Check, 5 Hazards, Self-Exams, Medications, Environments
  if (
    lower.includes('5 hazard') ||
    lower.includes('five hazard') ||
    lower.includes('hazard') ||
    lower.includes('flight surgeon') ||
    lower.includes('escalat') ||
    lower.includes('how do i') ||
    lower.includes('how to') ||
    lower.includes('self-exam') ||
    lower.includes('self exam') ||
    lower.includes('measure') ||
    lower.includes('status') ||
    lower.includes('vitals') ||
    lower.includes('telemetry') ||
    lower.includes('readiness') ||
    lower.includes('routine') ||
    lower.includes('check-in') ||
    lower.includes('check in') ||
    lower.includes('assess') ||
    lower.includes('med') ||
    lower.includes('pill') ||
    lower.includes('drug') ||
    lower.includes('stock') ||
    lower.includes('environment') ||
    lower.includes('rover') ||
    lower.includes('lunar') ||
    lower.includes('moon') ||
    lower.includes('mars') ||
    lower.includes('station') ||
    lower.includes('leo') ||
    lower.includes('artemis')
  ) {
    return formatSimpleReply({
      likely: `In ${ctx.location} (${ctx.communicationDelay} delay), your readiness is ${readiness}/100. Top concerns: low sleep (${ctx.healthData.sleepQuality.value} hrs, RED), rising radiation (${ctx.healthData.radiationExposure.value} mSv, YELLOW), and bone thinning (${ctx.healthData.boneDensityTScore.value} SD, YELLOW).`,
      steps: '1. Log pulse, blood pressure (cuff at heart level), blood sugar, temp, sleep, and mood in Manual Input. 2. Click "?" on any xEHR card to see why it matters in space. 3. Do 2.5 hours of daily resistance exercise and aim for 7+ hours of sleep.',
      medicine: 'Daily schedule: Calcium 600 mg + Vitamin D3 1000 IU (1 tablet with breakfast) and Multivitamin Formula-S (1 tablet with lunch). Caution: take with food.',
      watchFor: 'Chest pain, trouble breathing, post-spacewalk joint pain, fever 39°C+, blurry vision, or radiation 100 mSv+ (call flight surgeon right away).',
      doThisNow: 'Check your red Sleep alert on xEHR Overview and log today\'s vitals in Manual Input.',
    });
  }

  // 15. SCOPE GUARDRAIL (CRITICAL)
  return OUT_OF_SCOPE_RESPONSE;
}

export async function fetchCdssReply(
  updatedMessages: AiMessage[],
  context: CdssContext
): Promise<{ reply: string; source: 'gemini' | 'edge-local' }> {
  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const model = (import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const latestUserText = updatedMessages[updatedMessages.length - 1]?.text || '';

  if (!apiKey) {
    return {
      reply: generateLocalCdssReply(latestUserText, context),
      source: 'edge-local',
    };
  }

  const apiHistory = updatedMessages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }));

  const shelfSummary = context.medications
    .map((m) => `${m.name} ${m.dosage}: ${m.stock}/${m.totalStock} left, potency ${m.potency}`)
    .join('; ');

  const accessibilityNote = context.accessibility
    ? `Accessibility Profile -> Sensory: ${context.accessibility.sensoryMode}, Mobility: ${context.accessibility.mobilityProfile}, Socket Fit: ${context.accessibility.socketStatus}.`
    : '';

  const weatherNote = context.spaceWeather
    ? `NASA DONKI Space Weather -> Risk: ${context.spaceWeather.riskLevel.toUpperCase()} (${context.spaceWeather.evaStatus}), Flares: ${context.spaceWeather.flares.length}, SEPs: ${context.spaceWeather.seps.length}, CMEs: ${context.spaceWeather.cmes.length}, Guidance: ${context.spaceWeather.guidance}`
    : '';

  const contextSummary = `Crew: ${context.crewName}. Location: ${context.location} (Delay: ${context.communicationDelay}). Readiness: ${calculateReadinessScore(context.healthData)}/100. HR: ${context.healthData.heartRate.value} bpm, BP: ${context.healthData.bloodPressure.value} mmHg, Glucose: ${context.healthData.bloodGlucose.value} mg/dL, Temp: ${context.healthData.bodyTemp.value}°C, Radiation: ${context.healthData.radiationExposure.value} mSv, Bone T-Score: ${context.healthData.boneDensityTScore.value} SD, Sleep: ${context.healthData.sleepQuality.value} hrs, Mood: ${context.healthData.moodScore.value}/10. Drawer: ${shelfSummary}. ${accessibilityNote} ${weatherNote}`;

  const payload = {
    contents: apiHistory,
    systemInstruction: {
      parts: [{ text: `${SYSTEM_PROMPT}\n\nLive Vitals: ${contextSummary}` }],
    },
  };

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  let response: Response | null = null;
  let attempt = 0;
  while (attempt < 2) {
    try {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        break;
      }
    } catch (e) {}
    attempt++;
    await new Promise((r) => setTimeout(r, 800 * attempt));
  }

  if (!response || !response.ok) {
    return {
      reply: generateLocalCdssReply(latestUserText, context),
      source: 'edge-local',
    };
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    return {
      reply: generateLocalCdssReply(latestUserText, context),
      source: 'edge-local',
    };
  }

  return { reply: text, source: 'gemini' };
}

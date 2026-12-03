import {
  DonkiCmeEvent,
  DonkiFlareEvent,
  DonkiGstEvent,
  DonkiNotification,
  DonkiSepEvent,
  HealthStatus,
  SpaceWeatherSummary,
} from '../types/astraOrbit';

const STORAGE_KEY_API = 'astraorbit_nasa_donki_api_key';
const STORAGE_KEY_CACHE = 'astraorbit_nasa_donki_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

export function getStoredDonkiApiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(STORAGE_KEY_API) || '').trim();
  } catch {
    return '';
  }
}

export function saveStoredDonkiApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = key.trim();
    if (cleaned) {
      window.localStorage.setItem(STORAGE_KEY_API, cleaned);
    } else {
      window.localStorage.removeItem(STORAGE_KEY_API);
    }
    window.localStorage.removeItem(STORAGE_KEY_CACHE);
  } catch {
    // ignore storage errors
  }
}

export function getEffectiveDonkiKeyInfo(): {
  apiKey: string;
  keyMode: 'custom' | 'env' | 'demo';
} {
  const custom = getStoredDonkiApiKey();
  if (custom) return { apiKey: custom, keyMode: 'custom' };

  const envKey = (
    import.meta.env.VITE_NASA_API_KEY ||
    import.meta.env.VITE_NASA_DONKI_API_KEY ||
    ''
  ).trim();
  if (envKey) return { apiKey: envKey, keyMode: 'env' };

  return { apiKey: 'DEMO_KEY', keyMode: 'demo' };
}

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function evaluateSpaceWeather(
  flares: DonkiFlareEvent[],
  seps: DonkiSepEvent[],
  cmes: DonkiCmeEvent[],
  gsts: DonkiGstEvent[],
  location: string
): {
  riskLevel: HealthStatus;
  evaStatus: string;
  headline: string;
  guidance: string;
} {
  const hasXFlare = flares.some((f) => /^x/i.test(f.classType));
  const hasMFlare = flares.some((f) => /^m/i.test(f.classType));
  const maxKp = gsts.reduce((max, g) => Math.max(max, g.maxKp), 0);
  const fastCme = cmes.some((c) => (c.speedKms || 0) >= 900);

  if (seps.length > 0 || hasXFlare || maxKp >= 7) {
    return {
      riskLevel: 'red',
      evaStatus: 'Hold Spacewalks — Shelter Protocol',
      headline: `High Space Weather Alert: ${seps.length} solar particle storm(s), ${flares.length} flare(s), max Kp ${maxKp.toFixed(1)}.`,
      guidance:
        location.includes('LEO')
          ? 'Delay any outside spacewalks, stay inside the heavier-shielded station core, watch your radiation badge every 15 minutes, and check Potassium Iodide 65 mg only if the radiation checklist orders it.'
          : 'Move into the water-walled radiation shelter right away, cancel surface rover trips or spacewalks, log your radiation badge every 15 minutes, and check Potassium Iodide 65 mg per solar storm checklist.',
    };
  }

  if (hasMFlare || fastCme || maxKp >= 5 || cmes.length >= 3) {
    return {
      riskLevel: 'yellow',
      evaStatus: 'Caution — Check Radiation Badge',
      headline: `Moderate Solar Activity: ${flares.length} solar flare(s), ${cmes.length} CME(s), max Kp ${maxKp.toFixed(1)}.`,
      guidance:
        'Keep outside spacewalks short, wear an active radiation badge, confirm storm-shelter readiness, and ask Dr. Astra if you feel sick to your stomach or unusually tired.',
    };
  }

  return {
    riskLevel: 'green',
    evaStatus: 'Safe for Routine Mission & EVA',
    headline: `Space Weather Quiet: ${flares.length} flare(s), ${seps.length} particle storm(s), ${cmes.length} CME(s) in last 7 days.`,
    guidance:
      'Solar radiation conditions are calm right now. Routine spacewalks, rover drives, and daily exercise are safe—keep logging your normal radiation badge total.',
  };
}

export function getInitialSpaceWeather(location: string): SpaceWeatherSummary {
  const { keyMode } = getEffectiveDonkiKeyInfo();
  const baseEval = evaluateSpaceWeather([], [], [], [], location);
  return {
    ...baseEval,
    flares: [],
    seps: [],
    cmes: [],
    gsts: [],
    notifications: [],
    lastUpdated: new Date().toLocaleTimeString(),
    source: 'offline-fallback',
    keyMode,
  };
}

async function fetchDonkiJson(url: string): Promise<unknown[]> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const text = await res.text();
  if (!text.trim()) return [];
  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : [];
}

export async function fetchNasaDonkiWeather(
  location: string,
  forceRefresh = false
): Promise<SpaceWeatherSummary> {
  const { apiKey, keyMode } = getEffectiveDonkiKeyInfo();

  if (!forceRefresh && typeof window !== 'undefined') {
    try {
      const rawCache = window.localStorage.getItem(STORAGE_KEY_CACHE);
      if (rawCache) {
        const cached = JSON.parse(rawCache) as {
          timestamp: number;
          keyMode: string;
          data: SpaceWeatherSummary;
        };
        if (
          Date.now() - cached.timestamp < CACHE_TTL_MS &&
          cached.keyMode === keyMode
        ) {
          const reEval = evaluateSpaceWeather(
            cached.data.flares,
            cached.data.seps,
            cached.data.cmes,
            cached.data.gsts,
            location
          );
          return {
            ...cached.data,
            ...reEval,
            source: 'cached-donki',
          };
        }
      }
    } catch {
      // ignore cache parse errors
    }
  }

  const end = new Date();
  const start = new Date(end.getTime() - 6 * 24 * 60 * 60 * 1000);
  const startDate = formatUtcDate(start);
  const endDate = formatUtcDate(end);
  const base = 'https://api.nasa.gov/DONKI';
  const q = `startDate=${startDate}&endDate=${endDate}&api_key=${encodeURIComponent(apiKey)}`;

  try {
    const [flrRes, sepRes, cmeRes, gstRes, notifRes] = await Promise.allSettled([
      fetchDonkiJson(`${base}/FLR?${q}`),
      fetchDonkiJson(`${base}/SEP?${q}`),
      fetchDonkiJson(`${base}/CME?${q}`),
      fetchDonkiJson(`${base}/GST?${q}`),
      fetchDonkiJson(`${base}/notifications?startDate=${startDate}&endDate=${endDate}&type=all&api_key=${encodeURIComponent(apiKey)}`),
    ]);

    const allRejected = [flrRes, sepRes, cmeRes, gstRes, notifRes].every(
      (r) => r.status === 'rejected'
    );
    if (allRejected) {
      const firstErr =
        flrRes.status === 'rejected' ? String(flrRes.reason) : 'Network unavailable';
      throw new Error(firstErr);
    }

    const rawFlares = flrRes.status === 'fulfilled' ? flrRes.value : [];
    const rawSeps = sepRes.status === 'fulfilled' ? sepRes.value : [];
    const rawCmes = cmeRes.status === 'fulfilled' ? cmeRes.value : [];
    const rawGsts = gstRes.status === 'fulfilled' ? gstRes.value : [];
    const rawNotifs = notifRes.status === 'fulfilled' ? notifRes.value : [];

    const flares: DonkiFlareEvent[] = rawFlares
      .slice(-8)
      .reverse()
      .map((item: any) => ({
        flrID: String(item.flrID || Math.random()),
        classType: String(item.classType || 'C-Class'),
        peakTime: String(item.peakTime || item.beginTime || '').replace('T', ' ').slice(0, 16),
        sourceLocation: String(item.sourceLocation || 'Solar Disk'),
      }));

    const seps: DonkiSepEvent[] = rawSeps
      .slice(-6)
      .reverse()
      .map((item: any) => ({
        sepID: String(item.sepID || Math.random()),
        eventTime: String(item.eventTime || '').replace('T', ' ').slice(0, 16),
      }));

    const cmes: DonkiCmeEvent[] = rawCmes
      .slice(-8)
      .reverse()
      .map((item: any) => {
        const analysis = Array.isArray(item.cmeAnalyses) ? item.cmeAnalyses[0] : null;
        return {
          activityID: String(item.activityID || Math.random()),
          startTime: String(item.startTime || '').replace('T', ' ').slice(0, 16),
          note: String(item.note || 'Coronal mass ejection detected by solar observatories.'),
          speedKms: analysis?.speed ? Number(analysis.speed) : undefined,
        };
      });

    const gsts: DonkiGstEvent[] = rawGsts
      .slice(-6)
      .reverse()
      .map((item: any) => {
        const kpList = Array.isArray(item.allKpIndex) ? item.allKpIndex : [];
        const maxKp = kpList.reduce(
          (m: number, k: any) => Math.max(m, Number(k.kpIndex || 0)),
          0
        );
        return {
          gstID: String(item.gstID || Math.random()),
          startTime: String(item.startTime || '').replace('T', ' ').slice(0, 16),
          maxKp,
        };
      });

    const notifications: DonkiNotification[] = rawNotifs
      .slice(0, 5)
      .map((item: any) => ({
        messageID: String(item.messageID || Math.random()),
        messageType: String(item.messageType || 'DONKI'),
        messageIssueTime: String(item.messageIssueTime || '').replace('T', ' ').slice(0, 16),
        messageBody: String(item.messageBody || '').slice(0, 320),
      }));

    const evalResult = evaluateSpaceWeather(flares, seps, cmes, gsts, location);
    const summary: SpaceWeatherSummary = {
      ...evalResult,
      flares,
      seps,
      cmes,
      gsts,
      notifications,
      lastUpdated: new Date().toLocaleTimeString(),
      source: 'nasa-donki',
      keyMode,
    };

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          STORAGE_KEY_CACHE,
          JSON.stringify({ timestamp: Date.now(), keyMode, data: summary })
        );
      } catch {
        // ignore cache write errors
      }
    }

    return summary;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach NASA DONKI';
    const fallbackEval = evaluateSpaceWeather([], [], [], [], location);
    return {
      ...fallbackEval,
      flares: [],
      seps: [],
      cmes: [],
      gsts: [],
      notifications: [],
      lastUpdated: new Date().toLocaleTimeString(),
      source: 'offline-fallback',
      keyMode,
      errorNote:
        message.includes('403') || message.includes('429')
          ? 'Space weather feed is temporarily unavailable. Using local safety defaults — ask Dr. Astra for EVA and radiation guidance, or tap Refresh DONKI.'
          : `Offline / Earth-link unavailable. Running autonomous local safety defaults — ask Dr. Astra if you need weather or radiation guidance.`,
    };
  }
}

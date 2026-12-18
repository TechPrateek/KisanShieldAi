import type {
  AlertPreferences,
  AssistantResponse,
  CropId,
  FarmRecord,
  GrowthStageId,
  Language,
  LocationChoice,
  WeatherAlertItem,
  WeatherForecast,
} from '../types';
import { assessCropRisks, buildClientOfflineAssistantReply, extractQuestionSignals } from '../utils/riskEngine';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const CACHE_WEATHER_KEY = 'kisanshield_cached_weather_v1';
const USER_ID_KEY = 'kisanshield_user_id_v1';
const GUEST_FARMS_KEY = 'kisanshield_guest_farms_v1';
const ALERTS_STORAGE_KEY = 'kisanshield_alerts_v1';

export function getOrCreateUserId(): string {
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = `ks_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'X-User-Id': getOrCreateUserId(),
  };
}

export function getCachedWeather(): WeatherForecast | null {
  try {
    const raw = localStorage.getItem(CACHE_WEATHER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherForecast;
    return { ...parsed, source: 'cached' };
  } catch {
    return null;
  }
}

export function saveCachedWeather(forecast: WeatherForecast): void {
  if (forecast.source === 'demo') return;
  try {
    localStorage.setItem(CACHE_WEATHER_KEY, JSON.stringify(forecast));
  } catch {
    // Ignore quota errors on constrained devices
  }
}

export function clearCachedWeather(): void {
  localStorage.removeItem(CACHE_WEATHER_KEY);
}

export async function searchLocations(query: string): Promise<LocationChoice[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const res = await fetch(`${API_BASE}/api/geocode?q=${encodeURIComponent(trimmed)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const json = await res.json();
      return json.results || [];
    }
  } catch {
    // Fall back to direct Open-Meteo geocoding if local backend is stopped
  }

  const directUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed,
  )}&count=8&countryCode=IN&language=en&format=json`;
  const direct = await fetch(directUrl, { signal: AbortSignal.timeout(9000) });
  if (!direct.ok) throw new Error('Geocoding service unavailable');
  const data = await direct.json();
  const list = Array.isArray(data.results) ? data.results : [];
  return list
    .filter((c: Record<string, unknown>) => c.country_code === 'IN')
    .map((c: Record<string, unknown>) => ({
      id: Number(c.id),
      name: String(c.name || ''),
      district: c.admin2 ? String(c.admin2) : null,
      state: c.admin1 ? String(c.admin1) : null,
      label: [c.name, c.admin2, c.admin1].filter(Boolean).join(', '),
      latitude: Number(c.latitude),
      longitude: Number(c.longitude),
      elevation: typeof c.elevation === 'number' ? c.elevation : null,
    }));
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  locationLabel?: string,
): Promise<WeatherForecast> {
  let payload: WeatherForecast | null = null;

  try {
    const res = await fetch(
      `${API_BASE}/api/weather?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`,
      { signal: AbortSignal.timeout(9500) },
    );
    if (res.ok) {
      payload = (await res.json()) as WeatherForecast;
    }
  } catch {
    // Fall back to direct Open-Meteo request when backend proxy is not running
  }

  if (!payload) {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      timezone: 'Asia/Kolkata',
      forecast_days: '7',
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,precipitation',
      hourly:
        'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,soil_temperature_0cm,soil_moisture_0_to_1cm',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
    });
    const directRes = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!directRes.ok) {
      throw new Error('Unable to retrieve weather forecast');
    }
    const raw = await directRes.json();
    const soilTemp = raw.hourly?.soil_temperature_0cm?.[0];
    const soilMoist = raw.hourly?.soil_moisture_0_to_1cm?.[0];
    const code = raw.current?.weather_code ?? raw.hourly?.weather_code?.[0] ?? 0;
    payload = {
      source: 'live',
      provider: 'Open-Meteo',
      timezone: raw.timezone || 'Asia/Kolkata',
      fetchedAt: new Date().toISOString(),
      coordinates: { latitude: raw.latitude ?? latitude, longitude: raw.longitude ?? longitude, elevation: raw.elevation ?? null },
      current: {
        time: raw.current?.time || raw.hourly?.time?.[0] || null,
        temperature: raw.current?.temperature_2m ?? raw.hourly?.temperature_2m?.[0] ?? null,
        apparentTemperature: raw.current?.apparent_temperature ?? raw.hourly?.apparent_temperature?.[0] ?? null,
        humidity: raw.current?.relative_humidity_2m ?? raw.hourly?.relative_humidity_2m?.[0] ?? null,
        windSpeed: raw.current?.wind_speed_10m ?? raw.hourly?.wind_speed_10m?.[0] ?? null,
        windGusts: raw.current?.wind_gusts_10m ?? raw.hourly?.wind_gusts_10m?.[0] ?? null,
        precipitation: raw.current?.precipitation ?? 0,
        rainProbability: raw.hourly?.precipitation_probability?.[0] ?? null,
        soilTemperature: Number.isFinite(soilTemp) ? soilTemp : null,
        soilMoisture: Number.isFinite(soilMoist) ? soilMoist : null,
        sunrise: raw.daily?.sunrise?.[0] || null,
        sunset: raw.daily?.sunset?.[0] || null,
        weatherCode: code,
        condition: { en: 'Live Open-Meteo', hi: 'ताज़ा ओपन-मेटियो', icon: code >= 61 ? 'rain' : code === 45 || code === 48 ? 'fog' : code >= 2 ? 'partly-cloudy' : 'sun' },
      },
      hourly: raw.hourly,
      daily: raw.daily || {},
    };
  }

  const enriched: WeatherForecast = {
    ...payload,
    source: 'live',
    locationLabel: locationLabel || `${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E`,
  };
  saveCachedWeather(enriched);
  return enriched;
}

export async function askFarmingAssistant(params: {
  question: string;
  cropId: CropId;
  growthStage: GrowthStageId;
  weatherData: WeatherForecast;
  locationLabel: string;
  language: Language;
}): Promise<AssistantResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/assistant`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      return (await res.json()) as AssistantResponse;
    }
  } catch {
    // Offline or backend unavailable: return transparent client-side rule fallback
  }

  const signals = extractQuestionSignals(params.question);
  const assessment = assessCropRisks(
    params.weatherData,
    signals.requestedCropId || params.cropId,
    signals.requestedStageId || params.growthStage,
  );
  return buildClientOfflineAssistantReply({
    question: params.question,
    assessment,
    locationLabel: params.locationLabel,
    language: params.language,
  });
}

// --- Farm Persistence (Guest localStorage vs Cloud DynamoDB via API) ---
export function getGuestFarms(): FarmRecord[] {
  try {
    const raw = localStorage.getItem(GUEST_FARMS_KEY);
    return raw ? (JSON.parse(raw) as FarmRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveGuestFarms(farms: FarmRecord[]): void {
  localStorage.setItem(GUEST_FARMS_KEY, JSON.stringify(farms));
}

export async function loadFarms(cloudSync: boolean): Promise<{ storage: string; items: FarmRecord[] }> {
  if (!cloudSync) {
    return { storage: 'localStorage', items: getGuestFarms() };
  }
  const res = await fetch(`${API_BASE}/api/farms`, {
    headers: authHeaders(),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error('Cloud farm fetch failed');
  return (await res.json()) as { storage: string; items: FarmRecord[] };
}

export async function saveFarmRecord(
  farmInput: Omit<FarmRecord, 'farmId' | 'createdAt' | 'updatedAt'>,
  cloudSync: boolean,
  existingId?: string,
): Promise<FarmRecord> {
  if (!cloudSync) {
    const list = getGuestFarms();
    const now = new Date().toISOString();
    if (existingId) {
      const updated = list.map((f) => (f.farmId === existingId ? { ...f, ...farmInput, updatedAt: now } : f));
      saveGuestFarms(updated);
      return updated.find((f) => f.farmId === existingId)!;
    }
    const created: FarmRecord = {
      farmId: `local_${Math.random().toString(36).slice(2, 10)}`,
      ...farmInput,
      createdAt: now,
      updatedAt: now,
    };
    saveGuestFarms([...list, created]);
    return created;
  }

  const url = existingId ? `${API_BASE}/api/farms/${existingId}` : `${API_BASE}/api/farms`;
  const res = await fetch(url, {
    method: existingId ? 'PUT' : 'POST',
    headers: authHeaders(),
    body: JSON.stringify(farmInput),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Unable to save farm');
  }
  const data = await res.json();
  return data.item as FarmRecord;
}

export async function removeFarmRecord(farmId: string, cloudSync: boolean): Promise<void> {
  if (!cloudSync) {
    saveGuestFarms(getGuestFarms().filter((f) => f.farmId !== farmId));
    return;
  }
  const res = await fetch(`${API_BASE}/api/farms/${farmId}`, {
    method: 'DELETE',
    headers: authHeaders(),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error('Unable to delete farm');
}

// --- Alerts & Optional SNS ---
export interface LocalAlertsStore {
  preferences: AlertPreferences;
  history: WeatherAlertItem[];
}

export function getLocalAlertsStore(): LocalAlertsStore {
  const defaults: LocalAlertsStore = {
    preferences: {
      frost: true,
      heavyRainfall: true,
      heatStress: true,
      strongWinds: true,
      waterStress: true,
      snsConsent: false,
      snsEndpoint: '',
      snsStatus: 'disabled',
    },
    history: [],
  };
  try {
    const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export function saveLocalAlertsStore(store: LocalAlertsStore): void {
  localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(store));
}

export async function subscribeSnsAlerts(email: string, consentGiven: boolean) {
  const res = await fetch(`${API_BASE}/api/alerts/subscribe`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ email, consentGiven }),
    signal: AbortSignal.timeout(8000),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Subscription failed');
  return json as { ok: boolean; mode: string; status: string; message: string };
}

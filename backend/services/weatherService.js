const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const WEATHER_CODE_MAP = {
  0: { en: 'Clear sky', hi: 'साफ़ आसमान', icon: 'sun' },
  1: { en: 'Mainly clear', hi: 'मुख्यतः साफ़', icon: 'sun' },
  2: { en: 'Partly cloudy', hi: 'आंशिक बादल', icon: 'partly-cloudy' },
  3: { en: 'Overcast', hi: 'घने बादल', icon: 'cloud' },
  45: { en: 'Foggy', hi: 'कोहरा', icon: 'fog' },
  48: { en: 'Depositing rime fog', hi: 'घना कोहरा / पाला', icon: 'fog' },
  51: { en: 'Light drizzle', hi: 'हल्की बूंदाबांदी', icon: 'drizzle' },
  53: { en: 'Moderate drizzle', hi: 'मध्यम बूंदाबांदी', icon: 'drizzle' },
  55: { en: 'Dense drizzle', hi: 'तेज़ बूंदाबांदी', icon: 'drizzle' },
  61: { en: 'Light rain', hi: 'हल्की बारिश', icon: 'rain' },
  63: { en: 'Moderate rain', hi: 'मध्यम बारिश', icon: 'rain' },
  65: { en: 'Heavy rain', hi: 'भारी बारिश', icon: 'heavy-rain' },
  71: { en: 'Light snow', hi: 'हल्की बर्फ़बारी', icon: 'snow' },
  73: { en: 'Moderate snow', hi: 'मध्यम बर्फ़बारी', icon: 'snow' },
  75: { en: 'Heavy snow', hi: 'भारी बर्फ़बारी', icon: 'snow' },
  80: { en: 'Rain showers', hi: 'बारिश की बौछारें', icon: 'rain' },
  81: { en: 'Moderate showers', hi: 'मध्यम बौछारें', icon: 'rain' },
  82: { en: 'Violent showers', hi: 'तेज़ बौछारें', icon: 'heavy-rain' },
  95: { en: 'Thunderstorm', hi: 'आँधी-तूफ़ान', icon: 'storm' },
  96: { en: 'Thunderstorm with hail', hi: 'ओलावृष्टि के साथ तूफ़ान', icon: 'storm' },
  99: { en: 'Severe hailstorm', hi: 'तीव्र ओलावृष्टि', icon: 'storm' },
};

function describeWeatherCode(code) {
  return WEATHER_CODE_MAP[code] || { en: 'Variable weather', hi: 'परिवर्तनशील मौसम', icon: 'partly-cloudy' };
}

async function searchIndianLocations(query, count = 8) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    return [];
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: String(Math.min(Math.max(count, 1), 15)),
    countryCode: 'IN',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${OPEN_METEO_GEOCODE_URL}?${params}`, {
    signal: AbortSignal.timeout(8500),
  });

  if (!response.ok) {
    throw new Error(`Geocoding upstream failed with status ${response.status}`);
  }

  const json = await response.json();
  const results = Array.isArray(json.results) ? json.results : [];

  return results
    .filter((item) => item.country_code === 'IN' && Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
    .map((item) => ({
      id: item.id,
      name: item.name,
      district: item.admin2 || null,
      state: item.admin1 || null,
      label: [item.name, item.admin2, item.admin1].filter(Boolean).join(', '),
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation ?? null,
    }));
}

async function fetchWeatherForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone: 'Asia/Kolkata',
    forecast_days: '7',
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'weather_code',
      'wind_speed_10m',
      'wind_gusts_10m',
      'precipitation',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_gusts_10m',
      'soil_temperature_0cm',
      'soil_moisture_0_to_1cm',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
  });

  const response = await fetch(`${OPEN_METEO_FORECAST_URL}?${params}`, {
    signal: AbortSignal.timeout(9500),
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo upstream failed with status ${response.status}`);
  }

  const raw = await response.json();
  if (!raw || !raw.hourly || !Array.isArray(raw.hourly.temperature_2m)) {
    throw new Error('Incomplete forecast payload from Open-Meteo');
  }

  const currentCode = raw.current?.weather_code ?? raw.hourly.weather_code?.[0] ?? 0;
  const condition = describeWeatherCode(currentCode);

  const soilTemp = raw.hourly.soil_temperature_0cm?.[0];
  const soilMoist = raw.hourly.soil_moisture_0_to_1cm?.[0];

  return {
    source: 'live',
    provider: 'Open-Meteo',
    timezone: raw.timezone || 'Asia/Kolkata',
    fetchedAt: new Date().toISOString(),
    coordinates: {
      latitude: raw.latitude ?? latitude,
      longitude: raw.longitude ?? longitude,
      elevation: raw.elevation ?? null,
    },
    current: {
      time: raw.current?.time || raw.hourly.time?.[0] || null,
      temperature: raw.current?.temperature_2m ?? raw.hourly.temperature_2m?.[0] ?? null,
      apparentTemperature: raw.current?.apparent_temperature ?? raw.hourly.apparent_temperature?.[0] ?? null,
      humidity: raw.current?.relative_humidity_2m ?? raw.hourly.relative_humidity_2m?.[0] ?? null,
      windSpeed: raw.current?.wind_speed_10m ?? raw.hourly.wind_speed_10m?.[0] ?? null,
      windGusts: raw.current?.wind_gusts_10m ?? raw.hourly.wind_gusts_10m?.[0] ?? null,
      precipitation: raw.current?.precipitation ?? raw.hourly.precipitation?.[0] ?? 0,
      rainProbability: raw.hourly.precipitation_probability?.[0] ?? null,
      soilTemperature: Number.isFinite(soilTemp) ? soilTemp : null,
      soilMoisture: Number.isFinite(soilMoist) ? soilMoist : null,
      sunrise: raw.daily?.sunrise?.[0] || null,
      sunset: raw.daily?.sunset?.[0] || null,
      weatherCode: currentCode,
      condition,
    },
    hourly: raw.hourly,
    daily: raw.daily || {},
  };
}

module.exports = {
  describeWeatherCode,
  searchIndianLocations,
  fetchWeatherForecast,
};

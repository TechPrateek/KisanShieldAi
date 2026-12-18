import type { FarmRecord, WeatherForecast } from '../types';

export const GREATER_NOIDA_COORDS = {
  latitude: 28.4744,
  longitude: 77.504,
  label: 'Greater Noida, Gautam Buddha Nagar, Uttar Pradesh (Demo)',
};

export function createGreaterNoidaDemoForecast(): WeatherForecast {
  // Base 24h hourly cold winter night (1.0°C pre-dawn frost watch, preserved from original prototype)
  const baseDate = new Date('2026-12-18T18:00:00Z');
  const hourlyTemps = [
    9, 8, 7, 6, 5, 4, 3, 2, 1, 2, 4, 6,
    9, 12, 15, 17, 18, 17, 15, 13, 11, 9, 8, 7,
  ];
  const hourlyHumidity = [
    68, 72, 75, 78, 82, 85, 88, 90, 91, 86, 78, 70,
    60, 52, 46, 44, 45, 50, 58, 65, 70, 74, 77, 80,
  ];
  const hourlyWind = [
    6, 6, 5, 5, 5, 4, 4, 5, 6, 8, 10, 12,
    14, 15, 16, 15, 13, 10, 8, 7, 6, 6, 5, 5,
  ];

  const times = Array.from({ length: 24 }, (_, i) => {
    const dt = new Date(baseDate.getTime() + i * 3600_000);
    // Format as IST-like timestamp string
    const ist = new Date(dt.getTime() + 5.5 * 3600_000);
    return ist.toISOString().slice(0, 16);
  });

  const dailyTimes = Array.from({ length: 7 }, (_, d) => {
    const dt = new Date(Date.UTC(2026, 11, 19 + d));
    return dt.toISOString().slice(0, 10);
  });

  return {
    source: 'demo',
    provider: 'Sample Field Scenario · Greater Noida',
    timezone: 'Asia/Kolkata',
    fetchedAt: new Date().toISOString(),
    locationLabel: GREATER_NOIDA_COORDS.label,
    coordinates: {
      latitude: GREATER_NOIDA_COORDS.latitude,
      longitude: GREATER_NOIDA_COORDS.longitude,
      elevation: 201,
    },
    current: {
      time: times[0],
      temperature: 9.0,
      apparentTemperature: 7.4,
      humidity: 68,
      windSpeed: 6,
      windGusts: 11,
      precipitation: 0,
      rainProbability: 5,
      soilTemperature: 10.2,
      soilMoisture: 0.21,
      sunrise: '2026-12-19T07:08',
      sunset: '2026-12-19T17:27',
      weatherCode: 1,
      condition: { en: 'Clear cold night ahead', hi: 'साफ़ व ठंडी रात संभावित', icon: 'sun' },
    },
    hourly: {
      time: times,
      temperature_2m: hourlyTemps,
      apparent_temperature: hourlyTemps.map((t) => Number((t - 1.4).toFixed(1))),
      relative_humidity_2m: hourlyHumidity,
      precipitation_probability: Array(24).fill(5),
      precipitation: Array(24).fill(0),
      weather_code: hourlyTemps.map((t) => (t <= 3 ? 45 : 1)),
      wind_speed_10m: hourlyWind,
      wind_gusts_10m: hourlyWind.map((w) => Math.round(w * 1.4)),
      soil_temperature_0cm: hourlyTemps.map((t) => Number((t + 2.1).toFixed(1))),
      soil_moisture_0_to_1cm: Array(24).fill(0.21),
    },
    daily: {
      time: dailyTimes,
      weather_code: [1, 2, 1, 45, 2, 1, 1],
      temperature_2m_max: [18, 19, 20, 17, 19, 21, 22],
      temperature_2m_min: [1, 2.5, 4, 3, 5, 6, 7],
      sunrise: dailyTimes.map((d) => `${d}T07:08`),
      sunset: dailyTimes.map((d) => `${d}T17:27`),
      precipitation_sum: [0, 0, 0, 1.2, 0, 0, 0],
      precipitation_probability_max: [5, 10, 10, 25, 10, 5, 5],
      wind_speed_10m_max: [16, 14, 12, 18, 15, 11, 10],
    },
  };
}

export const SAMPLE_DEMO_FARMS: FarmRecord[] = [
  {
    farmId: 'demo_gn_wheat',
    name: 'Dadri Road North Plot',
    locationName: 'Greater Noida, Gautam Buddha Nagar, UP',
    latitude: 28.4744,
    longitude: 77.504,
    cropId: 'wheat',
    growthStage: 'vegetative',
    sowingDate: '2026-11-12',
    sizeValue: 4.5,
    sizeUnit: 'acres',
    createdAt: '2026-11-12T06:00:00Z',
    updatedAt: '2026-12-18T06:00:00Z',
  },
  {
    farmId: 'demo_gn_potato',
    name: 'Kasna Ridge Field',
    locationName: 'Greater Noida, Gautam Buddha Nagar, UP',
    latitude: 28.458,
    longitude: 77.532,
    cropId: 'potato',
    growthStage: 'flowering',
    sowingDate: '2026-10-25',
    sizeValue: 2.0,
    sizeUnit: 'acres',
    createdAt: '2026-10-25T06:00:00Z',
    updatedAt: '2026-12-18T06:00:00Z',
  },
];

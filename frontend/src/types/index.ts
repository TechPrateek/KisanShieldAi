export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type DataSourceMode = 'live' | 'cached' | 'demo';

export type NavTab =
  | 'landing'
  | 'dashboard'
  | 'farms'
  | 'forecast'
  | 'assistant'
  | 'alerts'
  | 'advisory'
  | 'settings';

export type CropId =
  | 'wheat'
  | 'rice'
  | 'potato'
  | 'mustard'
  | 'sugarcane'
  | 'tomato'
  | 'maize'
  | 'onion';

export type GrowthStageId =
  | 'germination'
  | 'vegetative'
  | 'flowering'
  | 'grain_filling'
  | 'maturity';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface LocationChoice {
  id?: number;
  name: string;
  district?: string | null;
  state?: string | null;
  label: string;
  latitude: number;
  longitude: number;
  elevation?: number | null;
}

export interface WeatherConditionInfo {
  en: string;
  hi: string;
  icon: string;
}

export interface WeatherForecast {
  source: DataSourceMode;
  provider: string;
  timezone: string;
  fetchedAt: string;
  locationLabel?: string;
  coordinates: {
    latitude: number;
    longitude: number;
    elevation?: number | null;
  };
  current: {
    time: string | null;
    temperature: number | null;
    apparentTemperature: number | null;
    humidity: number | null;
    windSpeed: number | null;
    windGusts: number | null;
    precipitation: number;
    rainProbability: number | null;
    soilTemperature: number | null;
    soilMoisture: number | null;
    sunrise: string | null;
    sunset: string | null;
    weatherCode: number;
    condition: WeatherConditionInfo;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature?: number[];
    relative_humidity_2m?: number[];
    precipitation_probability?: number[];
    precipitation?: number[];
    weather_code?: number[];
    wind_speed_10m?: number[];
    wind_gusts_10m?: number[];
    soil_temperature_0cm?: (number | null)[];
    soil_moisture_0_to_1cm?: (number | null)[];
  };
  daily: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    sunrise?: string[];
    sunset?: string[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
}

export interface RiskIndicator {
  id: 'frost' | 'heatStress' | 'heavyRainfall' | 'strongWinds' | 'waterStress';
  nameEn: string;
  nameHi: string;
  level: RiskLevel;
  score: number;
  color: 'green' | 'yellow' | 'orange' | 'red';
  labelEn: string;
  labelHi: string;
  observedValue: string;
  thresholdSummaryEn: string;
  thresholdSummaryHi: string;
  triggerEn: string;
  triggerHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export interface CropRiskAssessment {
  crop: {
    id: CropId;
    nameEn: string;
    nameHi: string;
    seasonEn: string;
    seasonHi: string;
  };
  stage: {
    id: GrowthStageId;
    labelEn: string;
    labelHi: string;
  };
  overall: {
    level: RiskLevel;
    score: number;
    color: 'green' | 'yellow' | 'orange' | 'red';
    labelEn: string;
    labelHi: string;
  };
  indicators: RiskIndicator[];
  metrics: {
    minTemp: number;
    maxTemp: number;
    rain24h: number;
    total7DayRain: number;
    maxWind: number;
    maxGust: number;
    avgHumidity: number | null;
    avgSoilMoisture: number | null;
  };
  references: {
    noteEn: string;
    noteHi: string;
    expertQuestionEn: string;
    expertQuestionHi: string;
    disclaimerEn: string;
    disclaimerHi: string;
  };
}

export interface FarmRecord {
  farmId: string;
  userId?: string;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  cropId: CropId;
  growthStage: GrowthStageId;
  sowingDate: string;
  sizeValue: number;
  sizeUnit: 'acres' | 'hectares' | 'bigha';
  createdAt: string;
  updatedAt: string;
}

export interface WeatherAlertItem {
  id: string;
  type: RiskIndicator['id'];
  level: RiskLevel;
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
  locationLabel: string;
  cropId: CropId;
  createdAt: string;
  read: boolean;
}

export interface AlertPreferences {
  frost: boolean;
  heavyRainfall: boolean;
  heatStress: boolean;
  strongWinds: boolean;
  waterStress: boolean;
  snsConsent: boolean;
  snsEndpoint: string;
  snsStatus: string;
}

export interface AssistantResponse {
  mode: 'amazon-bedrock' | 'rule-based-fallback' | 'offline-fallback';
  modelId: string;
  language: Language;
  weatherExplanation: string;
  potentialRisks: string[];
  precautionaryGuidance: string[];
  expertQuestions: string[];
  monitoringActivities: string[];
  disclaimer: string;
  fallbackReason?: string;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  lowDataMode: boolean;
  cloudSyncEnabled: boolean;
  voiceRate: number;
}

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  ChevronUp,
  Droplets,
  Sliders,
  Sunrise,
  Sunset,
  Thermometer,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CropId,
  CropRiskAssessment,
  GrowthStageId,
  Language,
  NavTab,
  WeatherForecast,
} from '../types';
import { getT } from '../locales/translations';
import { CROPS, GROWTH_STAGES, buildMorningBriefing } from '../utils/riskEngine';
import { AnimatedWeatherIcon } from '../components/AnimatedWeatherIcon';
import { RiskBadge } from '../components/RiskBadge';
import { LandscapeIllustration } from '../components/LandscapeIllustration';

interface DashboardPageProps {
  language: Language;
  weather: WeatherForecast;
  assessment: CropRiskAssessment;
  selectedCrop: CropId;
  selectedStage: GrowthStageId;
  lowDataMode: boolean;
  ttsSupported: boolean;
  speaking: boolean;
  onChangeCrop: (crop: CropId) => void;
  onChangeStage: (stage: GrowthStageId) => void;
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  language,
  weather,
  assessment,
  selectedCrop,
  selectedStage,
  lowDataMode,
  ttsSupported,
  speaking,
  onChangeCrop,
  onChangeStage,
  onSpeak,
  onStopSpeaking,
  onNavigate,
}) => {
  const t = getT(language);
  const hi = language === 'hi';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const locationLabel = weather.locationLabel || 'India';
  const briefing = buildMorningBriefing(assessment, locationLabel, language);

  const hourlyChartData = weather.hourly.time.slice(0, 24).map((iso, i) => ({
    hour: iso.slice(11, 16),
    temp: weather.hourly.temperature_2m[i],
    rain: weather.hourly.precipitation?.[i] ?? 0,
  }));

  const dailyTimes = weather.daily.time || [];

  const formatTimeShort = (iso: string | null) => (iso ? iso.slice(11, 16) : '--:--');

  return (
    <div className="space-y-6">
      {/* Hero Weather + Smart Morning Briefing */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-[#113C30] text-white p-6 relative overflow-hidden shadow-lg flex flex-col justify-between min-h-[260px]">
          <div className="absolute right-0 bottom-0 w-72 opacity-20 pointer-events-none">
            <LandscapeIllustration />
          </div>

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider bg-emerald-800/80 text-[#E1FA9B]">
                {weather.source === 'demo'
                  ? t.status.demo
                  : weather.source === 'cached'
                    ? t.status.cached
                    : t.status.live}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white pt-1">{locationLabel}</h2>
              <p className="text-sm text-emerald-100/90">
                {hi ? weather.current.condition.hi : weather.current.condition.en}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <AnimatedWeatherIcon
                icon={weather.current.condition.icon}
                size={46}
                lowDataMode={lowDataMode}
              />
              <div className="text-right">
                <div className="text-4xl sm:text-5xl font-extrabold text-[#E1FA9B] leading-none">
                  {weather.current.temperature !== null ? `${Math.round(weather.current.temperature)}°C` : '--'}
                </div>
                <div className="text-xs text-emerald-100 mt-1">
                  {t.dashboard.feelsLike}:{' '}
                  {weather.current.apparentTemperature !== null
                    ? `${Math.round(weather.current.apparentTemperature)}°C`
                    : '--'}
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Droplets size={14} />
                {t.dashboard.humidity}
              </div>
              <div className="text-lg font-bold mt-0.5">
                {weather.current.humidity !== null ? `${weather.current.humidity}%` : '--'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Wind size={14} />
                {t.dashboard.wind}
              </div>
              <div className="text-lg font-bold mt-0.5">
                {weather.current.windSpeed !== null ? `${Math.round(weather.current.windSpeed)} km/h` : '--'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Thermometer size={14} />
                {t.dashboard.soilTemp}
              </div>
              <div className="text-lg font-bold mt-0.5">
                {weather.current.soilTemperature !== null
                  ? `${weather.current.soilTemperature.toFixed(1)}°C`
                  : hi
                    ? 'उपलब्ध नहीं'
                    : 'N/A'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-100">
                <Sunrise size={14} />
                {t.dashboard.sunrise} / {t.dashboard.sunset}
              </div>
              <div className="text-sm font-bold mt-1 flex items-center gap-1.5">
                <span>{formatTimeShort(weather.current.sunrise)}</span>
                <Sunset size={13} className="text-amber-300" />
                <span>{formatTimeShort(weather.current.sunset)}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-emerald-200/80">
            <span>
              {t.status.lastUpdated}: {new Date(weather.fetchedAt).toLocaleString(hi ? 'hi-IN' : 'en-IN')}
            </span>
            <span>
              {t.dashboard.rainProb}:{' '}
              {weather.current.rainProbability !== null ? `${weather.current.rainProbability}%` : '--'} ·{' '}
              {t.dashboard.soilMoist}:{' '}
              {weather.current.soilMoisture !== null
                ? `${Math.round(weather.current.soilMoisture * 100)}%`
                : t.dashboard.unavailable}
            </span>
          </div>
        </div>

        {/* Smart Morning Briefing Card */}
        <div className="lg:col-span-5 ks-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-lg">{t.dashboard.morningBriefing}</h3>
              <RiskBadge level={assessment.overall.level} language={language} />
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">{briefing}</p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-semibold space-y-1">
                <span className="text-[var(--text-secondary)]">{t.farms.crop}</span>
                <select
                  aria-label={t.farms.crop}
                  value={selectedCrop}
                  onChange={(e) => onChangeCrop(e.target.value as CropId)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold"
                >
                  {Object.values(CROPS).map((c) => (
                    <option key={c.id} value={c.id}>
                      {hi ? c.nameHi : c.nameEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold space-y-1">
                <span className="text-[var(--text-secondary)]">{t.farms.growthStage}</span>
                <select
                  aria-label={t.farms.growthStage}
                  value={selectedStage}
                  onChange={(e) => onChangeStage(e.target.value as GrowthStageId)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold"
                >
                  {Object.values(GROWTH_STAGES).map((s) => (
                    <option key={s.id} value={s.id}>
                      {hi ? s.labelHi : s.labelEn}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {ttsSupported && (
                <button
                  type="button"
                  onClick={() => (speaking ? onStopSpeaking() : onSpeak(briefing))}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer"
                >
                  {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  {speaking ? t.dashboard.stopListening : t.dashboard.listenSummary}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-sm font-semibold hover:border-emerald-600 cursor-pointer"
              >
                <Bot size={16} />
                {t.dashboard.openAssistant}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('advisory')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-sm font-semibold hover:border-emerald-600 cursor-pointer"
              >
                <Sliders size={16} />
                {t.dashboard.openSimulator}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Explainable 5-Indicator Crop Risk Overview */}
      <section className="ks-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold">{t.dashboard.cropRiskOverview}</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {hi ? assessment.references.noteHi : assessment.references.noteEn}
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
            {hi ? assessment.crop.nameHi : assessment.crop.nameEn} ·{' '}
            {hi ? assessment.stage.labelHi : assessment.stage.labelEn}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
          {assessment.indicators.map((ind) => {
            const isOpen = expandedId === ind.id;
            return (
              <div
                key={ind.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-sm leading-snug">
                      {hi ? ind.nameHi : ind.nameEn}
                    </span>
                    <RiskBadge level={ind.level} language={language} />
                  </div>
                  <div className="text-lg font-extrabold text-[var(--text-primary)]">{ind.observedValue}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {hi ? ind.thresholdSummaryHi : ind.thresholdSummaryEn}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : ind.id)}
                    className="w-full flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 pt-2 border-t border-[var(--border-subtle)] cursor-pointer"
                  >
                    <span>{t.dashboard.whyTriggered}</span>
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {isOpen && (
                    <div className="mt-2.5 space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <p>{hi ? ind.triggerHi : ind.triggerEn}</p>
                      <p className="font-semibold text-[var(--text-primary)]">
                        {hi ? ind.guidanceHi : ind.guidanceEn}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-canvas)] p-3 rounded-xl border border-[var(--border-subtle)]">
          <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
          <span>{hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn}</span>
        </div>
      </section>

      {/* Hourly Chart + 7-Day Preview */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 ks-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-lg">{t.dashboard.hourlyChartTitle}</h3>
            <span className="text-xs text-[var(--text-secondary)]">IST (24h)</span>
          </div>

          {lowDataMode ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 text-xs">
              {hourlyChartData.slice(0, 12).map((row) => (
                <div
                  key={row.hour}
                  className="p-2 rounded-xl bg-[var(--bg-surface-muted)] text-center border border-[var(--border-subtle)]"
                >
                  <div className="text-[var(--text-secondary)]">{row.hour}</div>
                  <div className="font-extrabold text-sm">{row.temp}°C</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyChartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#15805A" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#15805A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={3} />
                  <YAxis tick={{ fontSize: 11 }} unit="°" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    name={hi ? 'तापमान (°C)' : 'Temp (°C)'}
                    stroke="#15805A"
                    strokeWidth={2.5}
                    fill="url(#tempFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 ks-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-lg">{t.dashboard.sevenDayPreview}</h3>
            <button
              type="button"
              onClick={() => onNavigate('forecast')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
            >
              {t.dashboard.viewFullForecast}
            </button>
          </div>
          <div className="space-y-2.5">
            {dailyTimes.slice(0, 7).map((day, idx) => {
              const tMin = weather.daily.temperature_2m_min?.[idx];
              const tMax = weather.daily.temperature_2m_max?.[idx];
              const rain = weather.daily.precipitation_sum?.[idx] ?? 0;
              return (
                <div
                  key={day}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-muted)] text-sm"
                >
                  <span className="font-semibold">{day}</span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {rain > 0 ? `${rain.toFixed(1)} mm` : hi ? 'शुष्क' : 'Dry'}
                  </span>
                  <span className="font-extrabold">
                    {tMin !== undefined ? `${Math.round(tMin)}°` : '--'} /{' '}
                    {tMax !== undefined ? `${Math.round(tMax)}°C` : '--'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

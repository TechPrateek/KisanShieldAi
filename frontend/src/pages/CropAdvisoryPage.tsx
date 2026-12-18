import React, { useState } from 'react';
import { BookOpen, FlaskConical, Layers, Sliders } from 'lucide-react';
import type { CropId, GrowthStageId, Language, WeatherForecast } from '../types';
import { getT } from '../locales/translations';
import {
  CROPS,
  GROWTH_STAGES,
  assessCropRisks,
  simulateWeatherAssessment,
} from '../utils/riskEngine';
import { RiskBadge } from '../components/RiskBadge';

interface CropAdvisoryPageProps {
  language: Language;
  weather: WeatherForecast;
  selectedStage: GrowthStageId;
}

export const CropAdvisoryPage: React.FC<CropAdvisoryPageProps> = ({
  language,
  weather,
  selectedStage,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  // 1. Multi-Crop Comparison state
  const [compareCrops, setCompareCrops] = useState<CropId[]>(['wheat', 'potato', 'mustard', 'tomato']);
  const [compareStage, setCompareStage] = useState<GrowthStageId>(selectedStage);

  const toggleCropCompare = (id: CropId) => {
    setCompareCrops((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((c) => c !== id) : prev) : [...prev, id],
    );
  };

  // 2. Hypothetical Weather Risk Simulator state
  const [simCrop, setSimCrop] = useState<CropId>('potato');
  const [simStage, setSimStage] = useState<GrowthStageId>('flowering');
  const [simMinTemp, setSimMinTemp] = useState(2);
  const [simMaxTemp, setSimMaxTemp] = useState(22);
  const [simRain, setSimRain] = useState(5);
  const [simWind, setSimWind] = useState(14);
  const [simHumidity, setSimHumidity] = useState(58);
  const [simDryDays, setSimDryDays] = useState(3);

  const simAssessment = simulateWeatherAssessment({
    minTemp: simMinTemp,
    maxTemp: simMaxTemp < simMinTemp ? simMinTemp + 4 : simMaxTemp,
    rain24h: simRain,
    windKmh: simWind,
    humidity: simHumidity,
    dryDays: simDryDays,
    cropId: simCrop,
    stageId: simStage,
  });

  const comparisonList = compareCrops.map((c) => assessCropRisks(weather, c, compareStage));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold">{t.advisory.title}</h2>
      </div>

      {/* Section A: Multi-Crop Risk Comparison */}
      <section className="ks-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <Layers size={20} className="text-emerald-700 dark:text-emerald-400" />
            {t.advisory.compareTitle}
          </h3>
          <select
            aria-label={t.farms.growthStage}
            value={compareStage}
            onChange={(e) => setCompareStage(e.target.value as GrowthStageId)}
            className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold"
          >
            {Object.values(GROWTH_STAGES).map((s) => (
              <option key={s.id} value={s.id}>
                {hi ? s.labelHi : s.labelEn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.values(CROPS).map((c) => {
            const active = compareCrops.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCropCompare(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  active
                    ? 'bg-[#113C30] text-white border-[#113C30]'
                    : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
                }`}
              >
                {hi ? c.nameHi : c.nameEn}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                <th className="py-2.5 pr-3">{t.farms.crop}</th>
                <th className="py-2.5 pr-3">{hi ? 'पाला' : 'Frost'}</th>
                <th className="py-2.5 pr-3">{hi ? 'लू / ताप' : 'Heat'}</th>
                <th className="py-2.5 pr-3">{hi ? 'भारी वर्षा' : 'Heavy Rain'}</th>
                <th className="py-2.5 pr-3">{hi ? 'तेज़ हवा' : 'Wind'}</th>
                <th className="py-2.5 pr-3">{hi ? 'जल तनाव' : 'Water Stress'}</th>
                <th className="py-2.5">{hi ? 'कुल स्तर' : 'Overall'}</th>
              </tr>
            </thead>
            <tbody>
              {comparisonList.map((item) => (
                <tr key={item.crop.id} className="border-b border-[var(--border-subtle)]/50">
                  <td className="py-3 pr-3 font-bold">{hi ? item.crop.nameHi : item.crop.nameEn}</td>
                  {item.indicators.map((ind) => (
                    <td key={ind.id} className="py-3 pr-3">
                      <RiskBadge level={ind.level} language={language} />
                    </td>
                  ))}
                  <td className="py-3">
                    <RiskBadge level={item.overall.level} language={language} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section B: Hypothetical Weather Risk Simulator */}
      <section className="ks-card p-6 space-y-5">
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <Sliders size={20} className="text-emerald-700 dark:text-emerald-400" />
            {t.advisory.simulatorTitle}
          </h3>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-100 text-amber-950 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-xs font-bold">
            <FlaskConical size={16} className="shrink-0" />
            <span>{t.advisory.simulatorBanner}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold space-y-1">
                <span>{t.farms.crop}</span>
                <select
                  value={simCrop}
                  onChange={(e) => setSimCrop(e.target.value as CropId)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                >
                  {Object.values(CROPS).map((c) => (
                    <option key={c.id} value={c.id}>
                      {hi ? c.nameHi : c.nameEn}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold space-y-1">
                <span>{t.farms.growthStage}</span>
                <select
                  value={simStage}
                  onChange={(e) => setSimStage(e.target.value as GrowthStageId)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                >
                  {Object.values(GROWTH_STAGES).map((s) => (
                    <option key={s.id} value={s.id}>
                      {hi ? s.labelHi : s.labelEn}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? 'न्यूनतम रात्रि तापमान (°C)' : 'Minimum Night Temperature (°C)'}</span>
                <span className="font-extrabold">{simMinTemp} °C</span>
              </div>
              <input
                type="range"
                min={-3}
                max={30}
                step={0.5}
                value={simMinTemp}
                onChange={(e) => {
                  const nextMin = Number(e.target.value);
                  setSimMinTemp(nextMin);
                  if (nextMin > simMaxTemp) setSimMaxTemp(nextMin);
                }}
                className="w-full accent-emerald-700"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? 'अधिकतम दिन तापमान (°C)' : 'Maximum Day Temperature (°C)'}</span>
                <span className="font-extrabold">{simMaxTemp} °C</span>
              </div>
              <input
                type="range"
                min={8}
                max={46}
                step={0.5}
                value={simMaxTemp}
                onChange={(e) => {
                  const nextMax = Number(e.target.value);
                  setSimMaxTemp(nextMax);
                  if (nextMax < simMinTemp) setSimMinTemp(nextMax);
                }}
                className="w-full accent-emerald-700"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? '24 घंटे की वर्षा (mm)' : '24-Hour Rainfall (mm)'}</span>
                <span className="font-extrabold">{simRain} mm</span>
              </div>
              <input
                type="range"
                min={0}
                max={130}
                step={1}
                value={simRain}
                onChange={(e) => setSimRain(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? 'हवा की गति (km/h)' : 'Wind Speed (km/h)'}</span>
                <span className="font-extrabold">{simWind} km/h</span>
              </div>
              <input
                type="range"
                min={0}
                max={70}
                step={1}
                value={simWind}
                onChange={(e) => setSimWind(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? 'सापेक्ष आर्द्रता (%)' : 'Relative Humidity (%)'}</span>
                <span className="font-extrabold">{simHumidity}%</span>
              </div>
              <input
                type="range"
                min={15}
                max={98}
                step={1}
                value={simHumidity}
                onChange={(e) => setSimHumidity(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <div className="flex justify-between font-semibold">
                <span>{hi ? 'लगातार सूखे दिन' : 'Consecutive Dry Days'}</span>
                <span className="font-extrabold">{simDryDays}</span>
              </div>
              <input
                type="range"
                min={0}
                max={14}
                step={1}
                value={simDryDays}
                onChange={(e) => setSimDryDays(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
              <span className="font-bold text-sm">
                {hi ? 'सिम्युलेटेड समग्र जोखिम (काल्पनिक)' : 'Simulated Overall Risk (Hypothetical)'}
              </span>
              <RiskBadge level={simAssessment.overall.level} language={language} />
            </div>

            {simAssessment.indicators.map((ind) => (
              <div
                key={ind.id}
                className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{hi ? ind.nameHi : ind.nameEn}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--text-secondary)]">{ind.observedValue}</span>
                    <RiskBadge level={ind.level} language={language} />
                  </div>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {hi ? ind.thresholdSummaryHi : ind.thresholdSummaryEn}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{hi ? ind.triggerHi : ind.triggerEn}</p>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {hi ? ind.guidanceHi : ind.guidanceEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Offline Field Reference Guide */}
      <section className="ks-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <BookOpen size={20} className="text-emerald-700 dark:text-emerald-400" />
            {t.advisory.offlineGuideTitle}
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            {hi ? 'ऑफ़लाइन उपलब्ध' : 'Available Offline'}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.values(CROPS).map((crop) => (
            <div
              key={crop.id}
              className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-base">{hi ? crop.nameHi : crop.nameEn}</h4>
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {hi ? crop.seasonHi : crop.seasonEn}
                </span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--text-secondary)]">
                {(hi ? crop.offlineTipsHi : crop.offlineTipsEn).map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

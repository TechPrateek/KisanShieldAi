import React, { useState } from 'react';
import { Cloud, HardDrive, MapPin, Pencil, Plus, Sprout, Trash2 } from 'lucide-react';
import type { CropId, FarmRecord, GrowthStageId, Language, WeatherForecast } from '../types';
import { getT } from '../locales/translations';
import { CROPS, GROWTH_STAGES, assessCropRisks } from '../utils/riskEngine';
import { RiskBadge } from '../components/RiskBadge';
import { searchLocations } from '../services/api';

interface MyFarmsPageProps {
  language: Language;
  farms: FarmRecord[];
  cloudSync: boolean;
  activeWeather: WeatherForecast;
  onSaveFarm: (
    input: Omit<FarmRecord, 'farmId' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => Promise<void>;
  onDeleteFarm: (farmId: string) => Promise<void>;
  onLoadSampleFarm: () => Promise<void>;
  onSelectFarmForDashboard: (farm: FarmRecord) => void;
}

export const MyFarmsPage: React.FC<MyFarmsPageProps> = ({
  language,
  farms,
  cloudSync,
  activeWeather,
  onSaveFarm,
  onDeleteFarm,
  onLoadSampleFarm,
  onSelectFarmForDashboard,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [locationName, setLocationName] = useState(activeWeather.locationLabel || 'Greater Noida, UP');
  const [latitude, setLatitude] = useState(activeWeather.coordinates.latitude);
  const [longitude, setLongitude] = useState(activeWeather.coordinates.longitude);
  const [cropId, setCropId] = useState<CropId>('wheat');
  const [growthStage, setGrowthStage] = useState<GrowthStageId>('vegetative');
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().slice(0, 10));
  const [sizeValue, setSizeValue] = useState('2.5');
  const [sizeUnit, setSizeUnit] = useState<'acres' | 'hectares' | 'bigha'>('acres');
  const [locResults, setLocResults] = useState<{ label: string; latitude: number; longitude: number }[]>([]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setLocationName(activeWeather.locationLabel || 'Greater Noida, UP');
    setLatitude(activeWeather.coordinates.latitude);
    setLongitude(activeWeather.coordinates.longitude);
    setCropId('wheat');
    setGrowthStage('vegetative');
    setSowingDate(new Date().toISOString().slice(0, 10));
    setSizeValue('2.5');
    setSizeUnit('acres');
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (farm: FarmRecord) => {
    setEditingId(farm.farmId);
    setName(farm.name);
    setLocationName(farm.locationName);
    setLatitude(farm.latitude);
    setLongitude(farm.longitude);
    setCropId(farm.cropId);
    setGrowthStage(farm.growthStage);
    setSowingDate(farm.sowingDate);
    setSizeValue(String(farm.sizeValue));
    setSizeUnit(farm.sizeUnit);
    setFormError('');
    setShowForm(true);
  };

  const handleLocLookup = async () => {
    if (locationName.trim().length < 2) return;
    try {
      const res = await searchLocations(locationName);
      setLocResults(res.map((r) => ({ label: r.label, latitude: r.latitude, longitude: r.longitude })));
    } catch {
      setFormError(hi ? 'स्थान खोज विफल रहा।' : 'Could not look up location.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const numSize = Number(sizeValue);
    if (name.trim().length < 2) {
      setFormError(hi ? 'कृपया खेत का नाम दर्ज करें।' : 'Please enter a valid farm name.');
      return;
    }
    if (!Number.isFinite(numSize) || numSize <= 0) {
      setFormError(hi ? 'खेत का क्षेत्रफल 0 से अधिक होना चाहिए।' : 'Farm size must be greater than 0.');
      return;
    }

    setSaving(true);
    try {
      await onSaveFarm(
        {
          name: name.trim(),
          locationName: locationName.trim(),
          latitude,
          longitude,
          cropId,
          growthStage,
          sowingDate,
          sizeValue: numSize,
          sizeUnit,
        },
        editingId || undefined,
      );
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">{t.farms.title}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.farms.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            {cloudSync ? <Cloud size={14} className="text-emerald-600" /> : <HardDrive size={14} />}
            {cloudSync ? t.farms.cloudBadge : t.farms.guestBadge}
          </span>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer"
          >
            <Plus size={16} />
            {t.farms.addFarm}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="ks-card p-6 space-y-4">
          <h3 className="text-lg font-extrabold">{editingId ? t.farms.editFarm : t.farms.addFarm}</h3>
          {formError && (
            <div className="p-3 rounded-xl bg-red-100 text-red-900 text-sm font-medium">{formError}</div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-sm">
              <span className="font-semibold">{t.farms.farmName}</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={hi ? 'जैसे: उत्तरी मेड़ खेत' : 'e.g. North Ridge Plot'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              />
            </label>

            <div className="space-y-1 text-sm">
              <span className="font-semibold block">{t.farms.location}</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                />
                <button
                  type="button"
                  onClick={handleLocLookup}
                  className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-xs font-bold cursor-pointer"
                >
                  {hi ? 'खोजें' : 'Lookup'}
                </button>
              </div>
              {locResults.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {locResults.slice(0, 4).map((r) => (
                    <button
                      key={`${r.latitude}-${r.longitude}`}
                      type="button"
                      onClick={() => {
                        setLocationName(r.label);
                        setLatitude(r.latitude);
                        setLongitude(r.longitude);
                        setLocResults([]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-300 text-xs cursor-pointer"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="space-y-1 text-sm">
              <span className="font-semibold">{t.farms.crop}</span>
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value as CropId)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              >
                {Object.values(CROPS).map((c) => (
                  <option key={c.id} value={c.id}>
                    {hi ? c.nameHi : c.nameEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-semibold">{t.farms.growthStage}</span>
              <select
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value as GrowthStageId)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              >
                {Object.values(GROWTH_STAGES).map((s) => (
                  <option key={s.id} value={s.id}>
                    {hi ? s.labelHi : s.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-semibold">{t.farms.sowingDate}</span>
              <input
                type="date"
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              />
            </label>

            <div className="space-y-1 text-sm">
              <span className="font-semibold block">{t.farms.farmSize}</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={sizeValue}
                  onChange={(e) => setSizeValue(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                />
                <select
                  value={sizeUnit}
                  onChange={(e) => setSizeUnit(e.target.value as 'acres' | 'hectares' | 'bigha')}
                  className="px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                >
                  <option value="acres">{hi ? 'एकड़' : 'Acres'}</option>
                  <option value="hectares">{hi ? 'हेक्टेयर' : 'Hectares'}</option>
                  <option value="bigha">{hi ? 'बीघा' : 'Bigha'}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm font-semibold cursor-pointer"
            >
              {t.farms.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer disabled:opacity-50"
            >
              {saving ? '...' : t.farms.saveFarm}
            </button>
          </div>
        </form>
      )}

      {farms.length === 0 ? (
        <div className="ks-card p-8 text-center space-y-4">
          <Sprout size={36} className="mx-auto text-emerald-700 dark:text-emerald-400" />
          <p className="text-[var(--text-secondary)] max-w-md mx-auto">{t.farms.noFarms}</p>
          <button
            type="button"
            onClick={onLoadSampleFarm}
            className="px-5 py-2.5 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer"
          >
            {t.farms.loadSample}
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {farms.map((farm) => {
            const farmRisk = assessCropRisks(activeWeather, farm.cropId, farm.growthStage);
            return (
              <div key={farm.farmId} className="ks-card p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold">{farm.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                        <MapPin size={13} />
                        {farm.locationName}
                      </p>
                    </div>
                    <RiskBadge level={farmRisk.overall.level} language={language} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                    <div className="p-2.5 rounded-xl bg-[var(--bg-surface-muted)]">
                      <span className="text-[var(--text-secondary)] block">{t.farms.crop}</span>
                      <span className="font-bold">
                        {hi ? CROPS[farm.cropId].nameHi : CROPS[farm.cropId].nameEn}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-surface-muted)]">
                      <span className="text-[var(--text-secondary)] block">{t.farms.growthStage}</span>
                      <span className="font-bold">
                        {hi ? GROWTH_STAGES[farm.growthStage].labelHi : GROWTH_STAGES[farm.growthStage].labelEn}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-surface-muted)]">
                      <span className="text-[var(--text-secondary)] block">{t.farms.sowingDate}</span>
                      <span className="font-bold">{farm.sowingDate}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-surface-muted)]">
                      <span className="text-[var(--text-secondary)] block">{t.farms.farmSize}</span>
                      <span className="font-bold">
                        {farm.sizeValue} {farm.sizeUnit}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => onSelectFarmForDashboard(farm)}
                    className="text-xs font-bold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
                  >
                    {hi ? 'डैशबोर्ड पर देखें →' : 'View on Dashboard →'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(farm)}
                      aria-label={`Edit ${farm.name}`}
                      className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-emerald-600 cursor-pointer"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFarm(farm.farmId)}
                      aria-label={`Delete ${farm.name}`}
                      className="p-2 rounded-lg border border-[var(--border-subtle)] text-red-600 hover:border-red-500 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

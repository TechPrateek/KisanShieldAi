import React, { useState } from 'react';
import { Cloud, Globe, Moon, Sun, Trash2, Volume2, Wifi } from 'lucide-react';
import type { AppSettings, Language } from '../types';
import { getT } from '../locales/translations';
import { clearCachedWeather } from '../services/api';

interface SettingsPageProps {
  settings: AppSettings;
  isOnline: boolean;
  ttsSupported: boolean;
  onUpdateSettings: (next: AppSettings) => void;
  onSpeakSample: (text: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  isOnline,
  ttsSupported,
  onUpdateSettings,
  onSpeakSample,
}) => {
  const t = getT(settings.language);
  const hi = settings.language === 'hi';
  const [cacheNotice, setCacheNotice] = useState('');

  const handleClearCache = () => {
    clearCachedWeather();
    setCacheNotice(
      hi ? 'कैश्ड मौसम डेटा हटा दिया गया है।' : 'Cached offline forecast cleared.',
    );
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-extrabold">{t.settings.title}</h2>

      <div className="ks-card p-6 space-y-5">
        {/* Language */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <Globe size={20} className="text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="font-bold">{t.settings.language}</div>
              <div className="text-xs text-[var(--text-secondary)]">English / हिन्दी</div>
            </div>
          </div>
          <div className="flex gap-2">
            {(['en', 'hi'] as Language[]).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, language: lng })}
                className={`px-4 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                  settings.language === lng
                    ? 'bg-[#113C30] text-white border-[#113C30]'
                    : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
                }`}
              >
                {lng === 'en' ? 'English' : 'हिन्दी'}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            {settings.theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
            <div className="font-bold">{t.settings.theme}</div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              className={`px-4 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[#113C30] text-white border-[#113C30]'
                  : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
              }`}
            >
              {hi ? 'लाइट' : 'Light'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              className={`px-4 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[#113C30] text-white border-[#113C30]'
                  : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
              }`}
            >
              {hi ? 'डार्क' : 'Dark'}
            </button>
          </div>
        </div>

        {/* Low Data Mode */}
        <label className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)] cursor-pointer">
          <div className="flex items-start gap-3">
            <Wifi size={20} className="mt-0.5 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="font-bold">{t.settings.lowData}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t.settings.lowDataDesc}</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.lowDataMode}
            onChange={(e) => onUpdateSettings({ ...settings, lowDataMode: e.target.checked })}
            className="w-5 h-5 accent-emerald-700 mt-1"
          />
        </label>

        {/* Cloud Sync */}
        <label className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)] cursor-pointer">
          <div className="flex items-start gap-3">
            <Cloud size={20} className="mt-0.5 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="font-bold">{t.settings.cloudSync}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t.settings.cloudSyncDesc}</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.cloudSyncEnabled}
            onChange={(e) => onUpdateSettings({ ...settings, cloudSyncEnabled: e.target.checked })}
            className="w-5 h-5 accent-emerald-700 mt-1"
          />
        </label>

        {/* Voice Speed */}
        <div className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              <Volume2 size={18} />
              {t.settings.voiceSpeed}: {settings.voiceRate.toFixed(1)}x
            </div>
            {ttsSupported && (
              <button
                type="button"
                onClick={() =>
                  onSpeakSample(
                    hi
                      ? 'किसानशील्ड मौसम सुरक्षा सारांश परीक्षण।'
                      : 'KisanShield farmer voice mode test.',
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
              >
                {t.settings.testVoice}
              </button>
            )}
          </div>
          <input
            type="range"
            min={0.7}
            max={1.3}
            step={0.1}
            value={settings.voiceRate}
            onChange={(e) => onUpdateSettings({ ...settings, voiceRate: Number(e.target.value) })}
            className="w-full accent-emerald-700"
          />
        </div>

        {/* Connectivity & Cache */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--text-secondary)]">
            {hi ? 'नेटवर्क स्थिति:' : 'Network status:'}{' '}
            <strong>{isOnline ? t.status.online : t.status.offline}</strong>
          </div>
          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold hover:border-red-500 cursor-pointer"
          >
            <Trash2 size={14} />
            {t.settings.clearCache}
          </button>
        </div>
        {cacheNotice && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{cacheNotice}</p>}
      </div>
    </div>
  );
};

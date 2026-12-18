import React, { useState } from 'react';
import { MapPin, Navigation, RefreshCw, Search, Sparkles } from 'lucide-react';
import type { Language, LocationChoice } from '../types';
import { getT } from '../locales/translations';
import { searchLocations } from '../services/api';

interface LocationSearchBarProps {
  language: Language;
  currentLocationLabel: string;
  loading: boolean;
  onSelectLocation: (loc: LocationChoice) => void;
  onUseDemo: () => void;
  onRefresh: () => void;
  onError: (msg: string) => void;
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  language,
  currentLocationLabel,
  loading,
  onSelectLocation,
  onUseDemo,
  onRefresh,
  onError,
}) => {
  const t = getT(language);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [choices, setChoices] = useState<LocationChoice[]>([]);
  const [detectingGps, setDetectingGps] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned.length < 2) return;
    setSearching(true);
    try {
      const results = await searchLocations(cleaned);
      setChoices(results);
      if (results.length === 0) {
        onError(
          language === 'hi'
            ? `"${cleaned}" के लिए कोई भारतीय स्थान नहीं मिला। पास का जिला खोजें।`
            : `No Indian locations found for "${cleaned}". Try a nearby town or district.`,
        );
      }
    } catch {
      onError(
        language === 'hi'
          ? 'स्थान खोज अभी उपलब्ध नहीं है। इंटरनेट जाँचें या डेमो मोड उपयोग करें।'
          : 'Location search unavailable right now. Check connectivity or use Demo mode.',
      );
    } finally {
      setSearching(false);
    }
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      onError(
        language === 'hi'
          ? 'आपके ब्राउज़र में GPS लोकेशन समर्थित नहीं है।'
          : 'Browser geolocation is not supported on this device.',
      );
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetectingGps(false);
        setChoices([]);
        onSelectLocation({
          name: language === 'hi' ? 'मेरा वर्तमान GPS स्थान' : 'My Current GPS Location',
          label: `${language === 'hi' ? 'GPS स्थान' : 'GPS Location'} (${pos.coords.latitude.toFixed(2)}°N, ${pos.coords.longitude.toFixed(2)}°E)`,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        setDetectingGps(false);
        onError(
          language === 'hi'
            ? 'GPS अनुमति नहीं मिली। कृपया गाँव या शहर का नाम खोजें।'
            : 'Location permission declined or unavailable. Please search your village or district.',
        );
      },
      { timeout: 10000, maximumAge: 300_000 },
    );
  };

  return (
    <div className="ks-card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-200">
          <MapPin size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{currentLocationLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={detectingGps || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-xs font-semibold hover:border-emerald-600 cursor-pointer disabled:opacity-50"
          >
            <Navigation size={14} />
            {detectingGps ? '...' : t.status.gps}
          </button>
          <button
            type="button"
            onClick={onUseDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700 text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            <Sparkles size={14} />
            {t.status.demoBtn}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label={t.status.retry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:border-emerald-600 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {t.status.retry}
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.status.searchPlaceholder}
            aria-label={t.status.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm sm:text-base"
          />
        </div>
        <button
          type="submit"
          disabled={searching || query.trim().length < 2}
          className="px-5 py-2.5 rounded-xl bg-[#113C30] text-white font-semibold text-sm sm:text-base hover:bg-[#15805A] transition-colors cursor-pointer disabled:opacity-50"
        >
          {searching ? '...' : t.status.searchBtn}
        </button>
      </form>

      {choices.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1" role="region" aria-label="Search results">
          {choices.map((c) => (
            <button
              key={`${c.latitude}-${c.longitude}-${c.label}`}
              type="button"
              onClick={() => {
                setChoices([]);
                onSelectLocation(c);
              }}
              className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100 dark:border-emerald-700 text-xs sm:text-sm font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900 cursor-pointer"
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

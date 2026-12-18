import React, { useState } from 'react';
import { Bell, CheckCheck, Mail, ShieldAlert } from 'lucide-react';
import type { AlertPreferences, Language, RiskIndicator, WeatherAlertItem } from '../types';
import { getT } from '../locales/translations';
import { RiskBadge } from '../components/RiskBadge';
import { subscribeSnsAlerts } from '../services/api';

interface RiskAlertsPageProps {
  language: Language;
  alerts: WeatherAlertItem[];
  preferences: AlertPreferences;
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onUpdatePreferences: (prefs: AlertPreferences) => void;
}

export const RiskAlertsPage: React.FC<RiskAlertsPageProps> = ({
  language,
  alerts,
  preferences,
  onToggleRead,
  onMarkAllRead,
  onUpdatePreferences,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  const [filterType, setFilterType] = useState<'all' | RiskIndicator['id']>('all');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [email, setEmail] = useState(preferences.snsEndpoint || '');
  const [consent, setConsent] = useState(preferences.snsConsent);
  const [subMessage, setSubMessage] = useState('');
  const [subError, setSubError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = alerts.filter((a) => {
    if (filterType !== 'all' && a.type !== filterType) return false;
    if (unreadOnly && a.read) return false;
    return true;
  });

  const handleTogglePref = (key: keyof Pick<AlertPreferences, 'frost' | 'heavyRainfall' | 'heatStress' | 'strongWinds' | 'waterStress'>) => {
    onUpdatePreferences({ ...preferences, [key]: !preferences[key] });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubMessage('');
    setSubError('');
    if (!consent) {
      setSubError(
        hi
          ? 'कृपया आगे बढ़ने से पहले सहमति चेकबॉक्स चुनें।'
          : 'Please check the consent box before subscribing.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await subscribeSnsAlerts(email, consent);
      setSubMessage(res.message);
      onUpdatePreferences({
        ...preferences,
        snsConsent: true,
        snsEndpoint: email.trim(),
        snsStatus: res.status,
      });
    } catch (err) {
      // If backend isn't running, store preference locally cleanly
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('valid email') || msg.toLowerCase().includes('consent')) {
        setSubError(msg);
      } else {
        onUpdatePreferences({
          ...preferences,
          snsConsent: true,
          snsEndpoint: email.trim(),
          snsStatus: 'saved_locally_sns_disabled',
        });
        setSubMessage(
          hi
            ? 'सहमति स्थानीय रूप से सहेजी गई। Amazon SNS डिफ़ॉल्ट रूप से बंद है ताकि कोई AWS शुल्क न लगे।'
            : 'Preference saved locally. Amazon SNS is disabled by default so no AWS charges occur.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const prefItems: { key: 'frost' | 'heavyRainfall' | 'heatStress' | 'strongWinds' | 'waterStress'; en: string; hi: string }[] = [
    { key: 'frost', en: 'Frost Alerts', hi: 'पाला चेतावनी' },
    { key: 'heavyRainfall', en: 'Heavy Rainfall Alerts', hi: 'भारी वर्षा चेतावनी' },
    { key: 'heatStress', en: 'Heatwave Alerts', hi: 'लू / ताप चेतावनी' },
    { key: 'strongWinds', en: 'Strong Wind Alerts', hi: 'तेज़ हवा चेतावनी' },
    { key: 'waterStress', en: 'Water Stress Alerts', hi: 'जल तनाव चेतावनी' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">{t.alerts.title}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.alerts.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold hover:border-emerald-600 cursor-pointer"
        >
          <CheckCheck size={16} />
          {t.alerts.markAllRead}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
            filterType === 'all'
              ? 'bg-[#113C30] text-white border-[#113C30]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
          }`}
        >
          {t.alerts.allTypes}
        </button>
        {prefItems.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setFilterType(p.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              filterType === p.key
                ? 'bg-[#113C30] text-white border-[#113C30]'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
            }`}
          >
            {hi ? p.hi : p.en}
          </button>
        ))}
        <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="w-4 h-4 accent-emerald-700"
          />
          {t.alerts.unreadOnly}
        </label>
      </div>

      {/* Alert History List */}
      <section className="space-y-3">
        {filtered.length === 0 ? (
          <div className="ks-card p-8 text-center text-[var(--text-secondary)] space-y-2">
            <Bell size={28} className="mx-auto opacity-60" />
            <p>{t.alerts.noAlerts}</p>
          </div>
        ) : (
          filtered.map((a) => (
            <div
              key={a.id}
              className={`ks-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !a.read ? 'border-l-4 border-l-emerald-600' : 'opacity-85'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge level={a.level} language={language} />
                  <h3 className="font-bold text-base">{hi ? a.titleHi : a.titleEn}</h3>
                  {!a.read && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                      {hi ? 'नया' : 'UNREAD'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{hi ? a.detailHi : a.detailEn}</p>
                <div className="text-xs text-[var(--text-secondary)]">
                  {a.locationLabel} · {new Date(a.createdAt).toLocaleString(hi ? 'hi-IN' : 'en-IN')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleRead(a.id)}
                className="self-start sm:self-center px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:border-emerald-600 cursor-pointer shrink-0"
              >
                {a.read ? (hi ? 'अपठित करें' : 'Mark Unread') : hi ? 'पढ़ा हुआ मानें' : 'Mark Read'}
              </button>
            </div>
          ))
        )}
      </section>

      {/* Alert Preferences & Optional Amazon SNS */}
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="ks-card p-6 space-y-4">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <ShieldAlert size={18} className="text-emerald-700 dark:text-emerald-400" />
            {hi ? 'अलर्ट प्राथमिकताएँ' : 'Alert Type Preferences'}
          </h3>
          <div className="space-y-2.5">
            {prefItems.map((p) => (
              <label
                key={p.key}
                className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <span className="text-sm font-semibold">{hi ? p.hi : p.en}</span>
                <input
                  type="checkbox"
                  checked={preferences[p.key]}
                  onChange={() => handleTogglePref(p.key)}
                  className="w-4 h-4 accent-emerald-700"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="ks-card p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="font-extrabold text-lg flex items-center gap-2">
              <Mail size={18} className="text-emerald-700 dark:text-emerald-400" />
              {t.alerts.snsTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">{t.alerts.snsNote}</p>
          </div>

          <form onSubmit={handleSubscribe} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              aria-label="Email for optional SNS alerts"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
            />
            <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
              />
              <span>{t.alerts.consentLabel}</span>
            </label>

            {subError && <div className="text-xs font-semibold text-red-600">{subError}</div>}
            {subMessage && <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{subMessage}</div>}

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-[var(--text-secondary)]">
                Status: <strong>{preferences.snsStatus}</strong>
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer disabled:opacity-50"
              >
                {submitting ? '...' : t.alerts.subscribeBtn}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

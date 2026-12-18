import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Bot,
  CloudSun,
  Download,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Settings as SettingsIcon,
  ShieldAlert,
  Sprout,
  Sun,
  Tractor,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  AlertPreferences,
  AppSettings,
  CropId,
  FarmRecord,
  GrowthStageId,
  LocationChoice,
  NavTab,
  WeatherAlertItem,
  WeatherForecast,
} from './types';
import { getT } from './locales/translations';
import { assessCropRisks } from './utils/riskEngine';
import { GREATER_NOIDA_COORDS, SAMPLE_DEMO_FARMS, createGreaterNoidaDemoForecast } from './utils/demoData';
import {
  fetchWeather,
  getCachedWeather,
  getLocalAlertsStore,
  loadFarms,
  removeFarmRecord,
  saveFarmRecord,
  saveGuestFarms,
  saveLocalAlertsStore,
} from './services/api';
import { useSpeech } from './hooks/useSpeech';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { KisanShieldLogo } from './components/Logo';
import { LocationSearchBar } from './components/LocationSearchBar';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { WeatherForecastPage } from './pages/WeatherForecastPage';
import { MyFarmsPage } from './pages/MyFarmsPage';
import { RiskAlertsPage } from './pages/RiskAlertsPage';
import { AssistantPage } from './pages/AssistantPage';
import { CropAdvisoryPage } from './pages/CropAdvisoryPage';
import { SettingsPage } from './pages/SettingsPage';

const SETTINGS_KEY = 'kisanshield_settings_v1';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw) as AppSettings;
  } catch {
    // ignore
  }
  return {
    language: 'en',
    theme: 'light',
    lowDataMode: false,
    cloudSyncEnabled: false,
    voiceRate: 1.0,
  };
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [activeTab, setActiveTab] = useState<NavTab>('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [weather, setWeather] = useState<WeatherForecast>(() => {
    const cached = getCachedWeather();
    return cached || createGreaterNoidaDemoForecast();
  });
  const [lastLiveTarget, setLastLiveTarget] = useState<LocationChoice | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [statusError, setStatusError] = useState('');

  const [selectedCrop, setSelectedCrop] = useState<CropId>('wheat');
  const [selectedStage, setSelectedStage] = useState<GrowthStageId>('vegetative');

  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlertItem[]>(() => getLocalAlertsStore().history);
  const [alertPrefs, setAlertPrefs] = useState<AlertPreferences>(() => getLocalAlertsStore().preferences);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const t = getT(settings.language);
  const hi = settings.language === 'hi';

  const speech = useSpeech(settings.language, settings.voiceRate);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    document.documentElement.lang = settings.language;
  }, [settings]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Load farms
  useEffect(() => {
    loadFarms(settings.cloudSyncEnabled)
      .then((res) => setFarms(res.items))
      .catch(() => {
        // Fallback to guest farms if cloud API unavailable
        loadFarms(false).then((res) => setFarms(res.items));
      });
  }, [settings.cloudSyncEnabled]);

  // Persist alert state
  useEffect(() => {
    saveLocalAlertsStore({ preferences: alertPrefs, history: alerts });
  }, [alertPrefs, alerts]);

  const assessment = useMemo(
    () => assessCropRisks(weather, selectedCrop, selectedStage),
    [weather, selectedCrop, selectedStage],
  );

  // Sync newly detected elevated weather risks into alert history
  const recordAlertsFromAssessment = useCallback(
    (forecast: WeatherForecast, crop: CropId, stage: GrowthStageId) => {
      const assessed = assessCropRisks(forecast, crop, stage);
      const elevated = assessed.indicators.filter((ind) => ind.level !== 'low');
      if (elevated.length === 0) return;

      const loc = forecast.locationLabel || 'India';
      setAlerts((prev) => {
        const next = [...prev];
        for (const ind of elevated) {
          const dayKey = forecast.fetchedAt.slice(0, 13);
          const id = `${ind.id}_${crop}_${loc}_${dayKey}`;
          if (!next.some((a) => a.id === id)) {
            next.unshift({
              id,
              type: ind.id,
              level: ind.level,
              titleEn: `${ind.nameEn} (${ind.labelEn}) — ${assessed.crop.nameEn}`,
              titleHi: `${ind.nameHi} (${ind.labelHi}) — ${assessed.crop.nameHi}`,
              detailEn: ind.triggerEn,
              detailHi: ind.triggerHi,
              locationLabel: loc,
              cropId: crop,
              createdAt: new Date().toISOString(),
              read: false,
            });
          }
        }
        return next.slice(0, 50);
      });
    },
    [],
  );

  const loadLocationWeather = useCallback(
    async (loc: LocationChoice) => {
      setLoadingWeather(true);
      setStatusError('');
      setLastLiveTarget(loc);
      try {
        const fresh = await fetchWeather(loc.latitude, loc.longitude, loc.label);
        setWeather(fresh);
        recordAlertsFromAssessment(fresh, selectedCrop, selectedStage);
      } catch {
        setStatusError(
          hi
            ? 'ताज़ा पूर्वानुमान लोड नहीं हो सका। पिछला सुरक्षित दृश्य दिखाया जा रहा है।'
            : 'Unable to fetch live weather. Previous forecast retained.',
        );
        const cached = getCachedWeather();
        if (cached) setWeather(cached);
      } finally {
        setLoadingWeather(false);
      }
    },
    [hi, recordAlertsFromAssessment, selectedCrop, selectedStage],
  );

  const handleUseDemo = useCallback(() => {
    setStatusError('');
    const demo = createGreaterNoidaDemoForecast();
    setWeather(demo);
    setSelectedCrop('potato');
    setSelectedStage('flowering');
    recordAlertsFromAssessment(demo, 'potato', 'flowering');
  }, [recordAlertsFromAssessment]);

  const handleReconnect = useCallback(() => {
    if (lastLiveTarget) {
      loadLocationWeather(lastLiveTarget);
    }
  }, [lastLiveTarget, loadLocationWeather]);

  const isOnline = useOnlineStatus(handleReconnect);

  const unreadAlertsCount = alerts.filter((a) => !a.read).length;

  const handleSaveFarm = async (
    input: Omit<FarmRecord, 'farmId' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => {
    const saved = await saveFarmRecord(input, settings.cloudSyncEnabled, existingId);
    setFarms((prev) =>
      existingId ? prev.map((f) => (f.farmId === existingId ? saved : f)) : [...prev, saved],
    );
  };

  const handleDeleteFarm = async (farmId: string) => {
    await removeFarmRecord(farmId, settings.cloudSyncEnabled);
    setFarms((prev) => prev.filter((f) => f.farmId !== farmId));
  };

  const handleLoadSampleFarm = async () => {
    if (!settings.cloudSyncEnabled) {
      saveGuestFarms(SAMPLE_DEMO_FARMS);
      setFarms(SAMPLE_DEMO_FARMS);
    } else {
      for (const f of SAMPLE_DEMO_FARMS) {
        await handleSaveFarm({
          name: f.name,
          locationName: f.locationName,
          latitude: f.latitude,
          longitude: f.longitude,
          cropId: f.cropId,
          growthStage: f.growthStage,
          sowingDate: f.sowingDate,
          sizeValue: f.sizeValue,
          sizeUnit: f.sizeUnit,
        });
      }
    }
  };

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ size?: number }>; badge?: number }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'farms', label: t.nav.farms, icon: Tractor },
    { id: 'forecast', label: t.nav.forecast, icon: CloudSun },
    { id: 'assistant', label: t.nav.assistant, icon: Bot },
    { id: 'alerts', label: t.nav.alerts, icon: Bell, badge: unreadAlertsCount || undefined },
    { id: 'advisory', label: t.nav.advisory, icon: Sprout },
    { id: 'settings', label: t.nav.settings, icon: SettingsIcon },
  ];

  if (activeTab === 'landing') {
    return (
      <LandingPage
        language={settings.language}
        theme={settings.theme}
        onToggleLanguage={() =>
          setSettings((s) => ({ ...s, language: s.language === 'en' ? 'hi' : 'en' }))
        }
        onToggleTheme={() =>
          setSettings((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }))
        }
        onGetStarted={() => {
          setActiveTab('dashboard');
          if (!lastLiveTarget && isOnline && weather.source === 'demo') {
            loadLocationWeather({
              name: 'Greater Noida',
              label: GREATER_NOIDA_COORDS.label.replace(' (Demo)', ''),
              latitude: GREATER_NOIDA_COORDS.latitude,
              longitude: GREATER_NOIDA_COORDS.longitude,
            });
          }
        }}
        onTryDemo={() => {
          handleUseDemo();
          setActiveTab('dashboard');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 justify-between z-30">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-3 w-full text-left cursor-pointer"
          >
            <KisanShieldLogo size={38} />
            <div>
              <div className="font-extrabold text-lg leading-none">{t.brand}</div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{t.tagline}</div>
            </div>
          </button>

          <nav className="space-y-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#113C30] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={18} />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setActiveTab('landing')}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <Home size={15} />
            {t.nav.landing}
          </button>
          {installPrompt && (
            <button
              type="button"
              onClick={() => {
                installPrompt.prompt();
                setInstallPrompt(null);
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-200 text-xs font-bold cursor-pointer"
            >
              <Download size={14} />
              {hi ? 'ऐप इंस्टॉल करें (PWA)' : 'Install App (PWA)'}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[var(--bg-surface)] h-full p-5 flex flex-col justify-between z-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <KisanShieldLogo size={34} />
                  <span className="font-extrabold text-lg">{t.brand}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl border border-[var(--border-subtle)]"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold ${
                        active ? 'bg-[#113C30] text-white' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={18} />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('landing');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold"
            >
              {t.nav.landing}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <Menu size={20} />
              </button>
              <span className="lg:hidden font-extrabold text-base">{t.brand}</span>

              {/* Online / Offline & Data Source Indicators */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                  isOnline
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                }`}
              >
                {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
                {isOnline ? t.status.online : t.status.offline}
              </span>

              {settings.lowDataMode && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  {t.status.lowData}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({ ...s, language: s.language === 'en' ? 'hi' : 'en' }))
                }
                className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs sm:text-sm font-bold hover:border-emerald-600 cursor-pointer"
              >
                {settings.language === 'en' ? 'हिन्दी' : 'English'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }))
                }
                aria-label="Toggle theme"
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-emerald-600 cursor-pointer"
              >
                {settings.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 lg:pb-10">
          {(activeTab === 'dashboard' || activeTab === 'forecast') && (
            <LocationSearchBar
              language={settings.language}
              currentLocationLabel={weather.locationLabel || 'India'}
              loading={loadingWeather}
              onSelectLocation={loadLocationWeather}
              onUseDemo={handleUseDemo}
              onRefresh={() =>
                loadLocationWeather(
                  lastLiveTarget || {
                    name: weather.locationLabel || 'Greater Noida',
                    label: weather.locationLabel || 'Greater Noida, UP',
                    latitude: weather.coordinates.latitude,
                    longitude: weather.coordinates.longitude,
                  },
                )
              }
              onError={(m) => setStatusError(m)}
            />
          )}

          {statusError && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-amber-100 text-amber-950 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-300 dark:border-amber-700 text-sm font-semibold"
            >
              <span className="flex items-center gap-2">
                <ShieldAlert size={17} className="shrink-0" />
                {statusError}
              </span>
              <button type="button" onClick={() => setStatusError('')} className="text-xs underline cursor-pointer">
                {hi ? 'बंद करें' : 'Dismiss'}
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={settings.lowDataMode ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={settings.lowDataMode ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardPage
                  language={settings.language}
                  weather={weather}
                  assessment={assessment}
                  selectedCrop={selectedCrop}
                  selectedStage={selectedStage}
                  lowDataMode={settings.lowDataMode}
                  ttsSupported={speech.ttsSupported}
                  speaking={speech.speaking}
                  onChangeCrop={setSelectedCrop}
                  onChangeStage={setSelectedStage}
                  onSpeak={speech.speak}
                  onStopSpeaking={speech.stopSpeaking}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'farms' && (
                <MyFarmsPage
                  language={settings.language}
                  farms={farms}
                  cloudSync={settings.cloudSyncEnabled}
                  activeWeather={weather}
                  onSaveFarm={handleSaveFarm}
                  onDeleteFarm={handleDeleteFarm}
                  onLoadSampleFarm={handleLoadSampleFarm}
                  onSelectFarmForDashboard={(farm) => {
                    setSelectedCrop(farm.cropId);
                    setSelectedStage(farm.growthStage);
                    loadLocationWeather({
                      name: farm.locationName,
                      label: farm.locationName,
                      latitude: farm.latitude,
                      longitude: farm.longitude,
                    });
                    setActiveTab('dashboard');
                  }}
                />
              )}

              {activeTab === 'forecast' && (
                <WeatherForecastPage
                  language={settings.language}
                  weather={weather}
                  lowDataMode={settings.lowDataMode}
                />
              )}

              {activeTab === 'assistant' && (
                <AssistantPage
                  language={settings.language}
                  weather={weather}
                  assessment={assessment}
                  selectedCrop={selectedCrop}
                  selectedStage={selectedStage}
                  sttSupported={speech.sttSupported}
                  ttsSupported={speech.ttsSupported}
                  listening={speech.listening}
                  onStartListening={speech.startListening}
                  onSpeak={speech.speak}
                />
              )}

              {activeTab === 'alerts' && (
                <RiskAlertsPage
                  language={settings.language}
                  alerts={alerts}
                  preferences={alertPrefs}
                  onToggleRead={(id) =>
                    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: !a.read } : a)))
                  }
                  onMarkAllRead={() => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))}
                  onUpdatePreferences={setAlertPrefs}
                />
              )}

              {activeTab === 'advisory' && (
                <CropAdvisoryPage
                  language={settings.language}
                  weather={weather}
                  selectedStage={selectedStage}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage
                  settings={settings}
                  isOnline={isOnline}
                  ttsSupported={speech.ttsSupported}
                  onUpdateSettings={setSettings}
                  onSpeakSample={speech.speak}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Bottom Quick Bar */}
        <nav
          aria-label="Mobile Quick Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] grid grid-cols-5 py-1.5 px-1"
        >
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 text-[10px] font-bold relative ${
                  active ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon size={18} />
                <span className="truncate max-w-[64px] mt-0.5">{item.label}</span>
                {item.badge ? (
                  <span className="absolute top-0.5 right-3 w-2 h-2 rounded-full bg-amber-500" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;

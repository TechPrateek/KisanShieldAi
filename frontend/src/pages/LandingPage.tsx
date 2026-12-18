import React from 'react';
import {
  ArrowRight,
  CloudSun,
  Cpu,
  Database,
  Globe,
  Languages,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { Language, ThemeMode } from '../types';
import { getT } from '../locales/translations';
import { KisanShieldLogo } from '../components/Logo';
import { LandscapeIllustration } from '../components/LandscapeIllustration';

interface LandingPageProps {
  language: Language;
  theme: ThemeMode;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onGetStarted: () => void;
  onTryDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
  onGetStarted,
  onTryDemo,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  const features = [
    {
      icon: CloudSun,
      title: hi ? 'हाइपर-लोकल भारतीय मौसम' : 'Hyper-Local Indian Weather',
      desc: hi
        ? 'गाँव, शहर या जिले की खोज या GPS से तुरंत सटीक तापमान, हवा, बारिश और मिट्टी के आँकड़े देखें।'
        : 'Search Indian villages, towns, or districts or use GPS for temperature, wind, rainfall, and soil metrics via Open-Meteo.',
    },
    {
      icon: ShieldCheck,
      title: hi ? '8 फसलों के लिए स्पष्ट जोखिम इंजन' : 'Explainable 8-Crop Risk Engine',
      desc: hi
        ? 'गेहूँ, धान, आलू, सरसों, गन्ना, टमाटर, मक्का और प्याज़ के लिए पाला, लू, भारी बारिश, हवा और जल तनाव चेतावनी।'
        : 'Transparent frost, heat stress, heavy rain, wind, and water-stress indicators across 8 crops and 5 growth stages.',
    },
    {
      icon: Languages,
      title: hi ? 'हिंदी व अंग्रेज़ी + वॉइस मोड' : 'Hindi & English + Farmer Voice',
      desc: hi
        ? 'बिना पेज रीफ्रेश किए भाषा बदलें और सुबह की फसल-मौसम रिपोर्ट स्पष्ट आवाज़ में सुनें।'
        : 'Instant language switching without refresh, Devanagari support, and text-to-speech weather summaries.',
    },
    {
      icon: WifiOff,
      title: hi ? 'ऑफ़लाइन और लो-इंटरनेट तैयार' : 'Offline & Low-Data Ready (PWA)',
      desc: hi
        ? 'पिछला सफल पूर्वानुमान सुरक्षित रहता है और कम नेटवर्क में लो-डेटा मोड तेज़ी से काम करता है।'
        : 'Caches your last live forecast with clear timestamps, auto-retries on reconnect, and offers a Low-Data mode.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: hi ? 'अपना खेत और फसल चुनें' : 'Select Location & Crop Stage',
      desc: hi
        ? 'अपने गाँव/जिले की लोकेशन चुनें और फसल की वर्तमान अवस्था दर्ज करें।'
        : 'Pick your village or district (or use GPS) and select your crop and current growth stage.',
    },
    {
      step: '02',
      title: hi ? 'मौसमी जोखिम कारण समझें' : 'Review Explainable Risk Triggers',
      desc: hi
        ? 'देखें कि किस घंटे का तापमान, वर्षा या हवा किस सीमा को पार कर रही है।'
        : 'See the exact forecast hour, temperature, rain, or wind value behind each Green/Yellow/Orange/Red indicator.',
    },
    {
      step: '03',
      title: hi ? 'सावधानी व विशेषज्ञ प्रश्न पाएं' : 'Prepare Precautions & KVK Questions',
      desc: hi
        ? 'सरल एहतियाती कदम पढ़ें, सारांश सुनें और कृषि अधिकारी से पूछने के लिए प्रश्न तैयार रखें।'
        : 'Listen to your morning briefing, follow safe non-chemical precautions, and get tailored questions for your local KVK.',
    },
  ];

  const awsStack = [
    { name: 'AWS Amplify', role: hi ? 'PWA फ्रंटएंड होस्टिंग' : 'Frontend & PWA Hosting', icon: Globe },
    { name: 'API Gateway + Lambda', role: hi ? 'सर्वरलेस Node.js API' : 'Throttled Serverless APIs', icon: Cpu },
    { name: 'Amazon DynamoDB', role: hi ? 'आइसोलेटेड खेत व अलर्ट डेटा' : 'User-Isolated Farms & Alerts', icon: Database },
    { name: 'Amazon Bedrock', role: hi ? 'वैकल्पिक AI सलाह (+ लोकल फ़ॉलबैक)' : 'Optional AI + Rule Fallback', icon: Sparkles },
    { name: 'SNS + EventBridge', role: hi ? 'वैकल्पिक शेड्यूल अलर्ट (डिफ़ॉल्ट बंद)' : 'Optional Alerts (Off by Default)', icon: Volume2 },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <KisanShieldLogo size={40} />
          <div>
            <span className="font-extrabold text-xl tracking-tight block leading-none">{t.brand}</span>
            <span className="text-xs text-[var(--text-secondary)]">{t.tagline}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold hover:border-emerald-600 cursor-pointer"
          >
            {language === 'en' ? 'हिन्दी' : 'English'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-emerald-600 cursor-pointer"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-16">
        {/* Hero Section */}
        <section className="rounded-3xl bg-[#113C30] text-white p-6 sm:p-10 lg:p-12 overflow-hidden relative shadow-xl">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6 relative z-10">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-[#E1FA9B] text-xs font-bold tracking-wide">
                <ShieldCheck size={15} />
                {t.landing.badge}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                {t.landing.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
                {t.landing.heroDesc}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#E1FA9B] text-[#113C30] font-extrabold text-base hover:bg-[#d5f57e] transition-colors cursor-pointer"
                >
                  {t.landing.getStarted}
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={onTryDemo}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-800/80 border border-emerald-500/60 text-white font-bold text-base hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Sparkles size={18} />
                  {t.landing.tryDemo}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <LandscapeIllustration className="w-full h-auto rounded-2xl shadow-lg border border-emerald-700/50" />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.landing.featuresTitle}</h2>
            <p className="text-[var(--text-secondary)]">{t.landing.featuresSubtitle}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="ks-card p-6 space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-bold text-lg">{f.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.landing.howTitle}</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {steps.map((s) => (
              <div key={s.step} className="ks-card p-6 space-y-3">
                <span className="text-xs font-extrabold tracking-widest text-emerald-700 dark:text-emerald-400">
                  STEP {s.step}
                </span>
                <h3 className="font-bold text-lg">{s.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* AWS Architecture */}
        <section className="ks-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold tracking-tight">{t.landing.awsTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.landing.awsSubtitle}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {awsStack.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-2"
                >
                  <Icon size={20} className="text-emerald-700 dark:text-emerald-400" />
                  <div className="font-bold text-sm">{item.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{item.role}</div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-8 px-4 sm:px-6 text-xs text-[var(--text-secondary)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-4">
          <div className="space-y-1">
            <div className="font-bold text-[var(--text-primary)]">KisanShield · AWS Winter Hacks 2026</div>
            <p>{t.landing.footerNote}</p>
          </div>
          <div className="sm:text-right space-y-1">
            <div>
              Weather &amp; Geocoding Data:{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-emerald-700"
              >
                Open-Meteo (CC BY 4.0)
              </a>{' '}
              &amp; GeoNames
            </div>
            <div>Runs locally with zero AWS credentials via rule-based fallback.</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

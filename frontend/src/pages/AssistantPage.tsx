import React, { useState } from 'react';
import { Bot, HelpCircle, Mic, MicOff, Send, ShieldCheck, Sparkles, Volume2 } from 'lucide-react';
import type {
  AssistantResponse,
  CropId,
  CropRiskAssessment,
  GrowthStageId,
  Language,
  WeatherForecast,
} from '../types';
import { getT } from '../locales/translations';
import { askFarmingAssistant } from '../services/api';

interface ChatTurn {
  id: string;
  question: string;
  reply: AssistantResponse;
}

interface AssistantPageProps {
  language: Language;
  weather: WeatherForecast;
  assessment: CropRiskAssessment;
  selectedCrop: CropId;
  selectedStage: GrowthStageId;
  sttSupported: boolean;
  ttsSupported: boolean;
  listening: boolean;
  onStartListening: (onTranscript: (txt: string) => void, onError?: (msg: string) => void) => void;
  onSpeak: (text: string) => void;
}

const SUGGESTED_QUESTIONS = [
  'Is there any frost risk tonight?',
  'What should I monitor in my wheat field?',
  'Is heavy rainfall expected tomorrow?',
  'मेरी आलू की फसल को पाले का खतरा है क्या?',
];

export const AssistantPage: React.FC<AssistantPageProps> = ({
  language,
  weather,
  assessment,
  selectedCrop,
  selectedStage,
  sttSupported,
  ttsSupported,
  listening,
  onStartListening,
  onSpeak,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const locationLabel = weather.locationLabel || 'India';

  const submitQuestion = async (qText: string) => {
    const cleaned = qText.trim();
    if (cleaned.length < 2 || loading) return;
    setLoading(true);
    setVoiceError('');
    setInput('');
    try {
      const reply = await askFarmingAssistant({
        question: cleaned,
        cropId: selectedCrop,
        growthStage: selectedStage,
        weatherData: weather,
        locationLabel,
        language,
      });
      setTurns((prev) => [{ id: String(Date.now()), question: cleaned, reply }, ...prev]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold flex items-center gap-2">
            <Bot size={24} className="text-emerald-700 dark:text-emerald-400" />
            {t.assistant.title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.assistant.subtitle}</p>
        </div>

        <div className="px-3.5 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs space-y-0.5">
          <div className="font-bold text-[var(--text-secondary)]">{t.assistant.contextLabel}</div>
          <div className="font-extrabold">
            {hi ? assessment.crop.nameHi : assessment.crop.nameEn} ·{' '}
            {hi ? assessment.stage.labelHi : assessment.stage.labelEn} · {locationLabel}
          </div>
        </div>
      </div>

      {/* Input & Suggested Questions */}
      <div className="ks-card p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(input);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.placeholder}
            aria-label={t.assistant.placeholder}
            className="flex-1 px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm sm:text-base"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={listening}
              onClick={() =>
                onStartListening(
                  (txt) => setInput(txt),
                  (err) => setVoiceError(err),
                )
              }
              title={sttSupported ? t.assistant.voiceInput : 'Voice input unsupported'}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-sm font-semibold hover:border-emerald-600 cursor-pointer disabled:opacity-50"
            >
              {listening ? <MicOff size={17} className="text-red-500" /> : <Mic size={17} />}
              {listening ? t.assistant.listening : t.assistant.voiceInput}
            </button>
            <button
              type="submit"
              disabled={loading || input.trim().length < 2}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#113C30] text-white text-sm font-bold hover:bg-[#15805A] cursor-pointer disabled:opacity-50"
            >
              <Send size={16} />
              {loading ? '...' : t.assistant.send}
            </button>
          </div>
        </form>

        {voiceError && <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">{voiceError}</p>}

        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
            {t.assistant.suggestedTitle}
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => submitQuestion(q)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-xs sm:text-sm font-medium hover:border-emerald-600 cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conversation Responses */}
      <div className="space-y-4">
        {turns.map((turn) => {
          const r = turn.reply;
          const isBedrock = r.mode === 'amazon-bedrock';
          const speakText = `${r.weatherExplanation} ${r.precautionaryGuidance.join(' ')}`;

          return (
            <article key={turn.id} className="ks-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <div className="font-extrabold text-base">“{turn.question}”</div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      isBedrock
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200'
                    }`}
                  >
                    <Sparkles size={12} />
                    {isBedrock ? t.assistant.bedrockMode : t.assistant.fallbackMode}
                  </span>
                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={() => onSpeak(speakText)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
                    >
                      <Volume2 size={14} />
                      {hi ? 'सुनें' : 'Listen'}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {hi ? 'सरल मौसम व्याख्या' : 'Simple Weather Explanation'}
                </h4>
                <p className="text-sm sm:text-base leading-relaxed">{r.weatherExplanation}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-orange-600" />
                    {hi ? 'संभावित फसल जोखिम' : 'Potential Crop Risks'}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-[var(--text-secondary)]">
                    {r.potentialRisks.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider">
                    {hi ? 'सामान्य एहतियाती मार्गदर्शन' : 'General Precautionary Guidance'}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-[var(--text-secondary)]">
                    {r.precautionaryGuidance.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle size={14} className="text-emerald-700" />
                    {hi ? 'कृषि विशेषज्ञ (KVK) से पूछने योग्य प्रश्न' : 'Questions for Agricultural Experts'}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-[var(--text-secondary)]">
                    {r.expertQuestions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider">
                    {hi ? 'सुझाई गई खेत निगरानी गतिविधियाँ' : 'Suggested Monitoring Activities'}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-[var(--text-secondary)]">
                    {r.monitoringActivities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] pt-1">{r.disclaimer}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
};

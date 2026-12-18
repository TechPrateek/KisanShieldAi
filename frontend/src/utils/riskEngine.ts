import type {
  CropId,
  CropRiskAssessment,
  GrowthStageId,
  Language,
  RiskIndicator,
  RiskLevel,
  WeatherForecast,
  AssistantResponse,
} from '../types';

export interface CropProfile {
  id: CropId;
  nameEn: string;
  nameHi: string;
  seasonEn: string;
  seasonHi: string;
  thresholds: {
    frost: { moderate: number; high: number; critical: number };
    heatStress: { moderate: number; high: number; critical: number };
    heavyRainfall24h: { moderate: number; high: number; critical: number };
    strongWindKmh: { moderate: number; high: number; critical: number };
    waterStressTemp: number;
  };
  stageSensitivity: Record<
    GrowthStageId,
    { frost: number; heatStress: number; heavyRainfall: number; strongWinds: number; waterStress: number }
  >;
  referenceNoteEn: string;
  referenceNoteHi: string;
  expertQuestionEn: string;
  expertQuestionHi: string;
  offlineTipsEn: string[];
  offlineTipsHi: string[];
}

export const GROWTH_STAGES: Record<GrowthStageId, { id: GrowthStageId; labelEn: string; labelHi: string }> = {
  germination: { id: 'germination', labelEn: 'Germination & Emergence', labelHi: 'अंकुरण और प्रारंभिक अवस्था' },
  vegetative: { id: 'vegetative', labelEn: 'Vegetative Growth', labelHi: 'वानस्पतिक वृद्धि अवस्था' },
  flowering: { id: 'flowering', labelEn: 'Flowering / Heading', labelHi: 'फूल आना / बाली निकलना' },
  grain_filling: { id: 'grain_filling', labelEn: 'Grain / Fruit / Tuber Filling', labelHi: 'दाना / फल / कंद भरने की अवस्था' },
  maturity: { id: 'maturity', labelEn: 'Maturity & Harvest', labelHi: 'पकने और कटाई की अवस्था' },
};

export const CROPS: Record<CropId, CropProfile> = {
  wheat: {
    id: 'wheat',
    nameEn: 'Wheat',
    nameHi: 'गेहूँ',
    seasonEn: 'Rabi',
    seasonHi: 'रबी',
    thresholds: {
      frost: { moderate: 3.0, high: 1.5, critical: 0.0 },
      heatStress: { moderate: 31.0, high: 34.0, critical: 37.5 },
      heavyRainfall24h: { moderate: 20, high: 40, critical: 65 },
      strongWindKmh: { moderate: 25, high: 38, critical: 50 },
      waterStressTemp: 30,
    },
    stageSensitivity: {
      germination: { frost: 1.0, heatStress: 0.9, heavyRainfall: 1.1, strongWinds: 0.6, waterStress: 1.2 },
      vegetative: { frost: 0.85, heatStress: 0.9, heavyRainfall: 0.9, strongWinds: 0.7, waterStress: 1.0 },
      flowering: { frost: 1.25, heatStress: 1.15, heavyRainfall: 1.15, strongWinds: 1.2, waterStress: 1.2 },
      grain_filling: { frost: 1.1, heatStress: 1.3, heavyRainfall: 1.1, strongWinds: 1.3, waterStress: 1.15 },
      maturity: { frost: 0.6, heatStress: 0.7, heavyRainfall: 1.35, strongWinds: 1.25, waterStress: 0.5 },
    },
    referenceNoteEn: 'Terminal heat above ~34°C during grain filling and lodging winds during heading/maturity are key wheat weather concerns (IMD/ICAR general guidance).',
    referenceNoteHi: 'दाना भरते समय ~34°C से अधिक तापमान और बाली निकलने पर तेज़ हवाएँ फसल गिरने का जोखिम बढ़ाती हैं (IMD/ICAR संदर्भ)।',
    expertQuestionEn: 'Is the wheat currently in heading or milk-dough stage, and should irrigation be adjusted for temperature stress?',
    expertQuestionHi: 'क्या गेहूँ अभी बाली निकलने या दूधिया अवस्था में है, और तापमान तनाव के लिए सिंचाई कब करनी चाहिए?',
    offlineTipsEn: [
      'Avoid heavy irrigation right before gusty winds (>30 km/h) during heading/maturity to reduce lodging.',
      'Check root-zone moisture at Crown Root Initiation (20–25 days after sowing) and flowering.',
    ],
    offlineTipsHi: [
      'बाली निकलने/पकने के समय तेज़ हवा (>30 किमी/घंटा) से ठीक पहले भारी सिंचाई न करें ताकि फसल गिरे नहीं।',
      'ताज जड़ निकलने (बुवाई के 20–25 दिन) और फूल आने पर मिट्टी की नमी अवश्य जाँचें।',
    ],
  },
  rice: {
    id: 'rice',
    nameEn: 'Rice (Paddy)',
    nameHi: 'धान (चावल)',
    seasonEn: 'Kharif / Summer',
    seasonHi: 'खरीफ / ग्रीष्म',
    thresholds: {
      frost: { moderate: 8.0, high: 5.0, critical: 2.0 },
      heatStress: { moderate: 35.0, high: 38.0, critical: 41.0 },
      heavyRainfall24h: { moderate: 45, high: 80, critical: 120 },
      strongWindKmh: { moderate: 28, high: 40, critical: 55 },
      waterStressTemp: 33,
    },
    stageSensitivity: {
      germination: { frost: 1.2, heatStress: 1.0, heavyRainfall: 1.25, strongWinds: 0.7, waterStress: 1.25 },
      vegetative: { frost: 1.0, heatStress: 0.9, heavyRainfall: 0.85, strongWinds: 0.8, waterStress: 1.15 },
      flowering: { frost: 1.3, heatStress: 1.3, heavyRainfall: 1.2, strongWinds: 1.25, waterStress: 1.35 },
      grain_filling: { frost: 1.1, heatStress: 1.1, heavyRainfall: 1.15, strongWinds: 1.3, waterStress: 1.15 },
      maturity: { frost: 0.7, heatStress: 0.75, heavyRainfall: 1.4, strongWinds: 1.3, waterStress: 0.5 },
    },
    referenceNoteEn: 'Paddy tolerates standing water in vegetative stages but is sensitive to heavy rain/wind during flowering and harvest, and heat >35°C at anthesis (FAO/ICAR).',
    referenceNoteHi: 'धान वानस्पतिक अवस्था में पानी सहन कर लेता है, लेकिन फूल और कटाई के समय भारी बारिश/तेज़ हवा व 35°C+ गर्मी से संवेदनशील होता है।',
    expertQuestionEn: 'How should field water depth be managed given the upcoming rain or dry forecast at this paddy stage?',
    expertQuestionHi: 'धान की इस अवस्था और आगामी बारिश/सूखे के पूर्वानुमान में खेत में पानी का स्तर कितना रखना चाहिए?',
    offlineTipsEn: [
      'Drain excess water 10–14 days before harvest so grain ripening and harvesting remain safe.',
      'Maintain bund heights before heavy monsoon showers to prevent nutrient runoff.',
    ],
    offlineTipsHi: [
      'कटाई से 10–14 दिन पहले अतिरिक्त पानी निकाल दें ताकि दाने समान रूप से पकें।',
      'तेज़ बारिश से पहले मेड़ों को मजबूत करें और अतिरिक्त जल निकासी मार्ग खुला रखें।',
    ],
  },
  potato: {
    id: 'potato',
    nameEn: 'Potato',
    nameHi: 'आलू',
    seasonEn: 'Rabi',
    seasonHi: 'रबी',
    thresholds: {
      frost: { moderate: 4.0, high: 2.0, critical: 0.0 },
      heatStress: { moderate: 29.0, high: 32.0, critical: 35.0 },
      heavyRainfall24h: { moderate: 20, high: 35, critical: 55 },
      strongWindKmh: { moderate: 30, high: 42, critical: 55 },
      waterStressTemp: 28,
    },
    stageSensitivity: {
      germination: { frost: 1.1, heatStress: 1.0, heavyRainfall: 1.2, strongWinds: 0.6, waterStress: 1.1 },
      vegetative: { frost: 1.25, heatStress: 1.0, heavyRainfall: 1.15, strongWinds: 0.8, waterStress: 1.15 },
      flowering: { frost: 1.35, heatStress: 1.15, heavyRainfall: 1.2, strongWinds: 0.9, waterStress: 1.25 },
      grain_filling: { frost: 1.25, heatStress: 1.25, heavyRainfall: 1.3, strongWinds: 0.85, waterStress: 1.2 },
      maturity: { frost: 0.9, heatStress: 0.9, heavyRainfall: 1.35, strongWinds: 0.7, waterStress: 0.6 },
    },
    referenceNoteEn: 'Potato foliage is highly frost-sensitive near 0–3°C; waterlogging in ridges increases tuber rot risk (CPRI/ICAR illustrative guidance).',
    referenceNoteHi: 'आलू की पत्तियाँ 0–3°C के पास पाले के प्रति अत्यधिक संवेदनशील होती हैं; मेड़ों में जलभराव से कंद सड़न का जोखिम बढ़ता है।',
    expertQuestionEn: 'Would light evening irrigation or ridge drainage help protect my potato crop under these forecast conditions?',
    expertQuestionHi: 'क्या इस पूर्वानुमान में हल्की शाम की सिंचाई या मेड़ों से जल निकासी आलू की फसल को बचाने में मदद करेगी?',
    offlineTipsEn: [
      'Light irrigation in the evening on frost-watch nights can help buffer soil heat around potato ridges.',
      'Never leave standing water in furrows after rain; clear drainage outlets immediately.',
    ],
    offlineTipsHi: [
      'पाले की आशंका वाली रात में शाम को हल्की सिंचाई मिट्टी के तापमान को संतुलित रखने में मदद कर सकती है।',
      'बारिश के बाद नालियों में पानी खड़ा न रहने दें; तुरंत जल निकासी करें।',
    ],
  },
  mustard: {
    id: 'mustard',
    nameEn: 'Mustard',
    nameHi: 'सरसों',
    seasonEn: 'Rabi',
    seasonHi: 'रबी',
    thresholds: {
      frost: { moderate: 3.5, high: 1.5, critical: 0.0 },
      heatStress: { moderate: 30.0, high: 33.5, critical: 36.5 },
      heavyRainfall24h: { moderate: 20, high: 38, critical: 60 },
      strongWindKmh: { moderate: 26, high: 38, critical: 52 },
      waterStressTemp: 29,
    },
    stageSensitivity: {
      germination: { frost: 1.0, heatStress: 1.0, heavyRainfall: 1.15, strongWinds: 0.6, waterStress: 1.15 },
      vegetative: { frost: 1.0, heatStress: 0.9, heavyRainfall: 0.95, strongWinds: 0.75, waterStress: 1.0 },
      flowering: { frost: 1.35, heatStress: 1.2, heavyRainfall: 1.25, strongWinds: 1.15, waterStress: 1.15 },
      grain_filling: { frost: 1.3, heatStress: 1.25, heavyRainfall: 1.2, strongWinds: 1.25, waterStress: 1.1 },
      maturity: { frost: 0.7, heatStress: 0.8, heavyRainfall: 1.35, strongWinds: 1.3, waterStress: 0.5 },
    },
    referenceNoteEn: 'Mustard flowering and pod-formation stages are notably vulnerable to frost (0–3°C) and sudden warm spells (DRMR/ICAR general thresholds).',
    referenceNoteHi: 'फूल आने और फली बनने की अवस्था में सरसों पाले (0–3°C) और अचानक बढ़ती गर्मी के प्रति संवेदनशील होती है।',
    expertQuestionEn: 'My mustard is in this growth stage—what preventive steps are recommended for frost or pod shattering?',
    expertQuestionHi: 'मेरी सरसों इस अवस्था में है—पाले या फलियों के चटकने से बचाव के लिए क्या कदम उठाएँ?',
    offlineTipsEn: [
      'Harvest when ~75–80% of siliquae (pods) turn yellow to avoid shattering during gusty winds.',
      'During cold waves at flowering, inspect pod set and consult your local KVK.',
    ],
    offlineTipsHi: [
      'तेज़ हवाओं में फली चटकने से बचाने के लिए ~75–80% फलियां पीली पड़ने पर कटाई करें।',
      'फूल आते समय शीतलहर होने पर फलियों की स्थिति जांचें और KVK से सलाह लें।',
    ],
  },
  sugarcane: {
    id: 'sugarcane',
    nameEn: 'Sugarcane',
    nameHi: 'गन्ना',
    seasonEn: 'Annual / Perennial',
    seasonHi: 'वार्षिक फसल',
    thresholds: {
      frost: { moderate: 4.5, high: 2.0, critical: 0.0 },
      heatStress: { moderate: 38.0, high: 41.0, critical: 44.0 },
      heavyRainfall24h: { moderate: 40, high: 75, critical: 110 },
      strongWindKmh: { moderate: 25, high: 36, critical: 48 },
      waterStressTemp: 35,
    },
    stageSensitivity: {
      germination: { frost: 1.2, heatStress: 1.05, heavyRainfall: 1.1, strongWinds: 0.5, waterStress: 1.25 },
      vegetative: { frost: 1.1, heatStress: 1.0, heavyRainfall: 0.85, strongWinds: 0.9, waterStress: 1.2 },
      flowering: { frost: 1.1, heatStress: 0.95, heavyRainfall: 0.95, strongWinds: 1.3, waterStress: 1.05 },
      grain_filling: { frost: 1.15, heatStress: 0.9, heavyRainfall: 1.0, strongWinds: 1.35, waterStress: 1.0 },
      maturity: { frost: 1.1, heatStress: 0.85, heavyRainfall: 1.15, strongWinds: 1.35, waterStress: 0.7 },
    },
    referenceNoteEn: 'Tall sugarcane canes face lodging risk from strong winds (>35 km/h) and frost injury to buds in North Indian winters (IISR/ICAR).',
    referenceNoteHi: 'लंबी गन्ने की फसल में तेज़ हवाओं (>35 km/h) से गिरने और उत्तर भारत की सर्दी में पाले से कल्लों को नुकसान का जोखिम रहता है।',
    expertQuestionEn: 'Should propping/tying canes or trash mulching be prioritized ahead of forecasted winds or cold nights?',
    expertQuestionHi: 'तेज़ हवा या ठंडी रातों से पहले गन्ने को बाँधने (प्रॉपिंग) या सूखी पत्तियों की मल्चिंग करनी चाहिए क्या?',
    offlineTipsEn: [
      'Trash mulching between rows conserves soil moisture during dry hot months.',
      'Tie/prop tall canes before seasonal storm winds to prevent stalk lodging.',
    ],
    offlineTipsHi: [
      'गर्मी व सूखे महीनों में कतारों के बीच गन्ने की सूखी पत्तियों की मल्चिंग नमी बचाती है।',
      'तेज़ हवा के मौसम से पहले लंबे गन्ने की बंधाई (प्रॉपिंग) करने से फसल गिरती नहीं।',
    ],
  },
  tomato: {
    id: 'tomato',
    nameEn: 'Tomato',
    nameHi: 'टमाटर',
    seasonEn: 'Rabi / Kharif / Zaid',
    seasonHi: 'रबी / खरीफ / जायद',
    thresholds: {
      frost: { moderate: 5.0, high: 2.5, critical: 0.5 },
      heatStress: { moderate: 32.0, high: 35.0, critical: 38.0 },
      heavyRainfall24h: { moderate: 18, high: 32, critical: 50 },
      strongWindKmh: { moderate: 24, high: 35, critical: 48 },
      waterStressTemp: 30,
    },
    stageSensitivity: {
      germination: { frost: 1.3, heatStress: 1.1, heavyRainfall: 1.3, strongWinds: 0.9, waterStress: 1.2 },
      vegetative: { frost: 1.25, heatStress: 1.0, heavyRainfall: 1.15, strongWinds: 1.0, waterStress: 1.15 },
      flowering: { frost: 1.35, heatStress: 1.35, heavyRainfall: 1.25, strongWinds: 1.15, waterStress: 1.25 },
      grain_filling: { frost: 1.3, heatStress: 1.25, heavyRainfall: 1.3, strongWinds: 1.2, waterStress: 1.2 },
      maturity: { frost: 1.15, heatStress: 1.1, heavyRainfall: 1.35, strongWinds: 1.1, waterStress: 0.85 },
    },
    referenceNoteEn: 'Tomato blossom drop increases above ~32–35°C, and tender shoots are damaged near 0–2°C; heavy rain raises fruit cracking and blight risk (IIHR/FAO).',
    referenceNoteHi: 'टमाटर में ~32–35°C से ऊपर फूल झड़ने लगते हैं और 0–2°C के पास पाले से नुकसान होता है; भारी बारिश से फल फटने का जोखिम बढ़ता है।',
    expertQuestionEn: 'How can I protect tomato flowers and staked plants from temperature extremes or heavy rain?',
    expertQuestionHi: 'तापमान में उतार-चढ़ाव या भारी बारिश से टमाटर के फूलों और सहारा दिए पौधों को कैसे बचाएँ?',
    offlineTipsEn: [
      'Stake plants securely and keep lower foliage clear of wet soil splash during rain.',
      'Maintain even soil moisture to reduce blossom-end rot and fruit cracking.',
    ],
    offlineTipsHi: [
      'पौधों को मजबूत सहारा (स्टेकिंग) दें और बारिश में निचली पत्तियों को गीली मिट्टी के छींटों से बचाएँ।',
      'फल फटने से रोकने के लिए मिट्टी में समान नमी बनाए रखें।',
    ],
  },
  maize: {
    id: 'maize',
    nameEn: 'Maize',
    nameHi: 'मक्का',
    seasonEn: 'Kharif / Rabi',
    seasonHi: 'खरीफ / रबी',
    thresholds: {
      frost: { moderate: 4.5, high: 2.0, critical: 0.0 },
      heatStress: { moderate: 34.0, high: 37.0, critical: 40.0 },
      heavyRainfall24h: { moderate: 28, high: 50, critical: 80 },
      strongWindKmh: { moderate: 26, high: 38, critical: 50 },
      waterStressTemp: 32,
    },
    stageSensitivity: {
      germination: { frost: 1.15, heatStress: 1.0, heavyRainfall: 1.25, strongWinds: 0.6, waterStress: 1.15 },
      vegetative: { frost: 1.1, heatStress: 0.95, heavyRainfall: 1.05, strongWinds: 0.85, waterStress: 1.1 },
      flowering: { frost: 1.25, heatStress: 1.35, heavyRainfall: 1.15, strongWinds: 1.25, waterStress: 1.35 },
      grain_filling: { frost: 1.15, heatStress: 1.2, heavyRainfall: 1.1, strongWinds: 1.3, waterStress: 1.2 },
      maturity: { frost: 0.75, heatStress: 0.8, heavyRainfall: 1.25, strongWinds: 1.2, waterStress: 0.6 },
    },
    referenceNoteEn: 'Maize tasseling/silking is very sensitive to heat (>35°C) and moisture deficit; waterlogging during early growth stunts roots (IIMR/FAO).',
    referenceNoteHi: 'मक्का में नर मंजरी/रेशे निकलते समय >35°C गर्मी और पानी की कमी से परागण प्रभावित होता है; शुरुआती जलभराव जड़ों को नुकसान पहुँचाता है।',
    expertQuestionEn: 'With this forecast during maize tasseling/vegetative growth, what drainage or irrigation priority is best?',
    expertQuestionHi: 'मक्का की इस अवस्था में वर्तमान मौसम को देखते हुए जल निकासी या सिंचाई में क्या प्राथमिकता रखें?',
    offlineTipsEn: [
      'Ensure zero waterlogging in knee-high maize; raised-bed drainage protects young roots.',
      'Prioritize moisture availability around tasseling and silking.',
    ],
    offlineTipsHi: [
      'शुरुआती मक्का में जलभराव बिल्कुल न होने दें; मेड़-नाली प्रणाली जड़ों की रक्षा करती है।',
      'नर मंजरी और रेशे निकलते समय खेत में पर्याप्त नमी सुनिश्चित करें।',
    ],
  },
  onion: {
    id: 'onion',
    nameEn: 'Onion',
    nameHi: 'प्याज़',
    seasonEn: 'Rabi / Kharif',
    seasonHi: 'रबी / खरीफ',
    thresholds: {
      frost: { moderate: 3.5, high: 1.5, critical: 0.0 },
      heatStress: { moderate: 34.0, high: 37.5, critical: 40.5 },
      heavyRainfall24h: { moderate: 18, high: 32, critical: 50 },
      strongWindKmh: { moderate: 28, high: 40, critical: 52 },
      waterStressTemp: 31,
    },
    stageSensitivity: {
      germination: { frost: 1.1, heatStress: 1.05, heavyRainfall: 1.3, strongWinds: 0.7, waterStress: 1.2 },
      vegetative: { frost: 1.0, heatStress: 0.95, heavyRainfall: 1.15, strongWinds: 0.8, waterStress: 1.15 },
      flowering: { frost: 1.15, heatStress: 1.15, heavyRainfall: 1.25, strongWinds: 1.1, waterStress: 1.2 },
      grain_filling: { frost: 1.05, heatStress: 1.2, heavyRainfall: 1.35, strongWinds: 0.9, waterStress: 1.15 },
      maturity: { frost: 0.8, heatStress: 0.85, heavyRainfall: 1.4, strongWinds: 0.8, waterStress: 0.5 },
    },
    referenceNoteEn: 'Onion bulbs are shallow-rooted (requiring steady moisture during bulbing) and vulnerable to heavy rain during bulb maturity and curing (DOGR/ICAR).',
    referenceNoteHi: 'प्याज़ की जड़ें उथली होती हैं और कंद बनते समय नियमित नमी आवश्यक होती है; कंद पकने पर भारी बारिश से सड़न का जोखिम बढ़ता है।',
    expertQuestionEn: 'How should I adjust irrigation or drainage before curing/harvest given the rain and humidity forecast?',
    expertQuestionHi: 'बारिश और नमी के पूर्वानुमान को देखते हुए कंद पकने/सुखाने के समय सिंचाई और निकासी कैसे संभालें?',
    offlineTipsEn: [
      'Stop irrigation 10–15 days prior to harvest when tops begin falling over.',
      'Cure harvested bulbs under dry shade with good airflow away from rain.',
    ],
    offlineTipsHi: [
      'पत्ते गिरने शुरू होने पर कटाई से 10–15 दिन पहले सिंचाई बंद कर दें।',
      'खुदाई के बाद प्याज़ को बारिश से बचाकर छायादार हवादार स्थान पर सुखाएँ।',
    ],
  },
};

const LEVEL_ORDER: RiskLevel[] = ['low', 'moderate', 'high', 'critical'];

const LEVEL_META: Record<
  RiskLevel,
  { level: RiskLevel; score: number; color: 'green' | 'yellow' | 'orange' | 'red'; labelEn: string; labelHi: string }
> = {
  low: { level: 'low', score: 1, color: 'green', labelEn: 'Low', labelHi: 'कम' },
  moderate: { level: 'moderate', score: 2, color: 'yellow', labelEn: 'Moderate', labelHi: 'मध्यम' },
  high: { level: 'high', score: 3, color: 'orange', labelEn: 'High', labelHi: 'अधिक' },
  critical: { level: 'critical', score: 4, color: 'red', labelEn: 'Critical', labelHi: 'गंभीर' },
};

function maxLevel(a: RiskLevel, b: RiskLevel): RiskLevel {
  return LEVEL_ORDER.indexOf(a) >= LEVEL_ORDER.indexOf(b) ? a : b;
}

function elevateLevel(level: RiskLevel, factor: number): RiskLevel {
  const idx = LEVEL_ORDER.indexOf(level);
  if (idx === 0 && factor >= 1.25) return level;
  if (factor >= 1.25 && idx > 0 && idx < 3) return LEVEL_ORDER[idx + 1];
  if (factor <= 0.7 && idx > 1) return LEVEL_ORDER[idx - 1];
  return level;
}

export class RiskValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RiskValidationError';
  }
}

function round1(n: number): number {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? 0 : r;
}

function requireFiniteInRange(
  obj: Record<string, unknown>,
  key: string,
  min: number,
  max: number,
  optionalDefault?: number,
): number {
  const hasKey = Object.prototype.hasOwnProperty.call(obj, key);
  if (!hasKey) {
    if (optionalDefault !== undefined) return optionalDefault;
    throw new RiskValidationError(`${key} is required and must be a finite number`);
  }
  const val = obj[key];
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new RiskValidationError(`${key} must be a finite number`);
  }
  if (val < min || val > max) {
    throw new RiskValidationError(`${key} must be between ${min} and ${max}`);
  }
  return val;
}

function safeMax(arr: (number | null | undefined)[], fallback = 0): number {
  const nums = arr.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  return nums.length ? Math.max(...nums) : fallback;
}

function safeSum(arr: (number | null | undefined)[]): number {
  return arr.reduce<number>((acc, v) => acc + (typeof v === 'number' && Number.isFinite(v) ? v : 0), 0);
}

function safeAvg(arr: (number | null | undefined)[], fallback: number | null = null): number | null {
  const nums = arr.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (!nums.length) return fallback;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function formatHourIST(iso?: string): string {
  if (!iso || typeof iso !== 'string') return 'upcoming hours';
  return iso.replace('T', ' ').slice(0, 16) + ' IST';
}

export function assessCropRisks(
  weatherData: WeatherForecast,
  cropId: CropId = 'wheat',
  stageId: GrowthStageId = 'vegetative',
): CropRiskAssessment {
  if (!weatherData || typeof weatherData !== 'object') {
    throw new RiskValidationError('Missing weather forecast data; cannot assess crop risk');
  }
  const crop = CROPS[cropId] || CROPS.wheat;
  const stage = GROWTH_STAGES[stageId] || GROWTH_STAGES.vegetative;
  const sens = crop.stageSensitivity[stage.id] || crop.stageSensitivity.vegetative;
  const th = crop.thresholds;

  const hourly = weatherData.hourly && typeof weatherData.hourly === 'object' ? weatherData.hourly : ({} as WeatherForecast['hourly']);
  const daily = weatherData.daily && typeof weatherData.daily === 'object' ? weatherData.daily : {};

  const temps = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
  const times = Array.isArray(hourly.time) ? hourly.time : [];
  const humidity = Array.isArray(hourly.relative_humidity_2m) ? hourly.relative_humidity_2m : [];
  const precipHourly = Array.isArray(hourly.precipitation) ? hourly.precipitation : [];
  const winds = Array.isArray(hourly.wind_speed_10m) ? hourly.wind_speed_10m : [];
  const gusts = Array.isArray(hourly.wind_gusts_10m) ? hourly.wind_gusts_10m : [];
  const soilMoisture = Array.isArray(hourly.soil_moisture_0_to_1cm) ? hourly.soil_moisture_0_to_1cm : [];

  const dailyMaxTemps = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
  const dailyMinTemps = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : [];
  const dailyRainSum = Array.isArray(daily.precipitation_sum) ? daily.precipitation_sum : [];
  const dailyWindMax = Array.isArray(daily.wind_speed_10m_max) ? daily.wind_speed_10m_max : [];
  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];

  const temps24 = temps.slice(0, 24);
  const winds24 = winds.slice(0, 24);
  const gusts24 = gusts.slice(0, 24);
  const precip24 = precipHourly.slice(0, 24);

  const validHourlyTemps = (temps24.length ? temps24 : temps).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const validDailyMin = dailyMinTemps.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const validDailyMax = dailyMaxTemps.slice(0, 3).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

  if (!validHourlyTemps.length && !validDailyMin.length && !validDailyMax.length) {
    throw new RiskValidationError('Missing or invalid weather temperature data; cannot assess crop risk');
  }

  const minHourlyTemp = validHourlyTemps.length
    ? Math.min(...validHourlyTemps)
    : validDailyMin.length ? Math.min(...validDailyMin) : Math.min(...validDailyMax);
  const minDailyTemp = validDailyMin.length ? Math.min(...validDailyMin) : minHourlyTemp;
  const effectiveMinTemp = round1(Math.min(minHourlyTemp, minDailyTemp));
  if (effectiveMinTemp < -90 || effectiveMinTemp > 70) {
    throw new RiskValidationError('Weather minimum temperature is outside physically valid range (-90..70 °C)');
  }
  const minTempIdx = temps.indexOf(minHourlyTemp);
  const minTempTime = minTempIdx >= 0 ? formatHourIST(times[minTempIdx]) : dailyTimes[0] || 'upcoming night';

  let baseFrost: RiskLevel = 'low';
  if (effectiveMinTemp <= th.frost.critical) baseFrost = 'critical';
  else if (effectiveMinTemp <= th.frost.high) baseFrost = 'high';
  else if (effectiveMinTemp <= th.frost.moderate) baseFrost = 'moderate';
  const frostLevel = elevateLevel(baseFrost, sens.frost);

  const maxHourlyTemp = validHourlyTemps.length
    ? Math.max(...validHourlyTemps)
    : validDailyMax.length ? Math.max(...validDailyMax) : Math.max(...validDailyMin);
  const maxDailyTemp = validDailyMax.length ? Math.max(...validDailyMax) : maxHourlyTemp;
  const effectiveMaxTemp = round1(Math.max(maxHourlyTemp, maxDailyTemp));
  if (effectiveMaxTemp < -90 || effectiveMaxTemp > 70) {
    throw new RiskValidationError('Weather maximum temperature is outside physically valid range (-90..70 °C)');
  }
  const maxTempIdx = temps.indexOf(maxHourlyTemp);
  const maxTempTime = maxTempIdx >= 0 ? formatHourIST(times[maxTempIdx]) : dailyTimes[0] || 'afternoon';

  let baseHeat: RiskLevel = 'low';
  if (effectiveMaxTemp >= th.heatStress.critical) baseHeat = 'critical';
  else if (effectiveMaxTemp >= th.heatStress.high) baseHeat = 'high';
  else if (effectiveMaxTemp >= th.heatStress.moderate) baseHeat = 'moderate';
  const heatLevel = elevateLevel(baseHeat, sens.heatStress);

  const rain24h = round1(Math.max(safeSum(precip24), safeMax(dailyRainSum.slice(0, 2), 0)));
  const peakHourlyRain = round1(safeMax(precip24, 0));
  const maxRainDayVal = safeMax(dailyRainSum, rain24h);
  const maxRainDayIdx = dailyRainSum.indexOf(maxRainDayVal);
  const rainPeakLabel = maxRainDayIdx >= 0 && dailyTimes[maxRainDayIdx] ? dailyTimes[maxRainDayIdx] : 'next 24–48h';

  let baseRain: RiskLevel = 'low';
  if (rain24h >= th.heavyRainfall24h.critical || peakHourlyRain >= 20) baseRain = 'critical';
  else if (rain24h >= th.heavyRainfall24h.high || peakHourlyRain >= 12) baseRain = 'high';
  else if (rain24h >= th.heavyRainfall24h.moderate || peakHourlyRain >= 6) baseRain = 'moderate';
  const rainLevel = elevateLevel(baseRain, sens.heavyRainfall);

  const maxWind = round1(Math.max(safeMax(winds24, 0), safeMax(dailyWindMax.slice(0, 2), 0)));
  const maxGust = round1(safeMax(gusts24, maxWind));
  const effectiveWind = round1(Math.max(maxWind, maxGust * 0.85));
  const windIdx = winds.indexOf(safeMax(winds24, 0));
  const windTime = windIdx >= 0 ? formatHourIST(times[windIdx]) : 'forecast window';

  let baseWind: RiskLevel = 'low';
  if (effectiveWind >= th.strongWindKmh.critical) baseWind = 'critical';
  else if (effectiveWind >= th.strongWindKmh.high) baseWind = 'high';
  else if (effectiveWind >= th.strongWindKmh.moderate) baseWind = 'moderate';
  const windLevel = elevateLevel(baseWind, sens.strongWinds);

  const total7DayRain = round1(safeSum(dailyRainSum.length ? dailyRainSum : precipHourly));
  const avgHumidityRaw = safeAvg(humidity.slice(0, 24), null);
  const avgHumidity = avgHumidityRaw !== null ? Math.round(avgHumidityRaw) : null;
  const avgSoilMoisture = safeAvg(soilMoisture.slice(0, 24), null);
  const dryDaysCount = dailyRainSum.length ? dailyRainSum.filter((r) => (r ?? 0) < 1).length : total7DayRain < 1 ? 3 : 0;

  let baseWater: RiskLevel = 'low';
  const lowSoil = avgSoilMoisture !== null && avgSoilMoisture < 0.14;
  const veryLowSoil = avgSoilMoisture !== null && avgSoilMoisture < 0.09;
  if (
    (avgHumidity !== null && total7DayRain < 2 && effectiveMaxTemp >= th.waterStressTemp + 4 && avgHumidity < 38) ||
    (veryLowSoil && total7DayRain < 2 && effectiveMaxTemp >= th.waterStressTemp)
  ) {
    baseWater = 'critical';
  } else if (
    (avgHumidity !== null && total7DayRain < 3 && effectiveMaxTemp >= th.waterStressTemp + 1 && avgHumidity < 48) ||
    (lowSoil && total7DayRain < 3)
  ) {
    baseWater = 'high';
  } else if (avgHumidity !== null && dryDaysCount >= 5 && effectiveMaxTemp >= th.waterStressTemp - 2 && avgHumidity < 60) {
    baseWater = 'moderate';
  }
  const waterLevel = elevateLevel(baseWater, sens.waterStress);

  const indicators: RiskIndicator[] = [
    {
      id: 'frost',
      nameEn: 'Frost & Cold Stress',
      nameHi: 'पाला और शीत तनाव',
      ...LEVEL_META[frostLevel],
      observedValue: `${effectiveMinTemp.toFixed(1)} °C`,
      thresholdSummaryEn: `Watch ≤ ${th.frost.moderate}°C · High ≤ ${th.frost.high}°C · Critical ≤ ${th.frost.critical}°C`,
      thresholdSummaryHi: `सतर्कता ≤ ${th.frost.moderate}°C · अधिक ≤ ${th.frost.high}°C · गंभीर ≤ ${th.frost.critical}°C`,
      triggerEn:
        frostLevel === 'low'
          ? `Minimum forecast temperature (${effectiveMinTemp.toFixed(1)}°C around ${minTempTime}) remains above the ${th.frost.moderate}°C watch band for ${crop.nameEn}.`
          : `Minimum forecast temperature drops to ${effectiveMinTemp.toFixed(1)}°C around ${minTempTime}, crossing ${crop.nameEn}'s frost watch threshold (stage sensitivity ×${sens.frost.toFixed(2)}).`,
      triggerHi:
        frostLevel === 'low'
          ? `न्यूनतम तापमान (${effectiveMinTemp.toFixed(1)}°C, लगभग ${minTempTime}) ${crop.nameHi} की ${th.frost.moderate}°C सतर्कता सीमा से ऊपर है।`
          : `न्यूनतम तापमान ${minTempTime} के आसपास ${effectiveMinTemp.toFixed(1)}°C तक गिर रहा है, जो ${crop.nameHi} की पाला सीमा को पार करता है (अवस्था संवेदनशीलता ×${sens.frost.toFixed(2)})।`,
      guidanceEn:
        frostLevel === 'low'
          ? 'Normal cold-season field monitoring; check morning dew and thermometer readings in low-lying plots.'
          : 'Consider light evening irrigation if soil is dry, cover young nursery beds with thatch/polythene, and verify local IMD frost advisories.',
      guidanceHi:
        frostLevel === 'low'
          ? 'सामान्य निगरानी रखें; निचले खेतों में सुबह के तापमान पर नज़र रखें।'
          : 'यदि मिट्टी सूखी हो तो शाम को हल्की सिंचाई पर विचार करें, नर्सरी/छोटे पौधों को पुआल या शीट से ढकें और स्थानीय IMD सलाह देखें।',
    },
    {
      id: 'heatStress',
      nameEn: 'Heat Stress',
      nameHi: 'ताप तनाव / लू',
      ...LEVEL_META[heatLevel],
      observedValue: `${effectiveMaxTemp.toFixed(1)} °C`,
      thresholdSummaryEn: `Moderate ≥ ${th.heatStress.moderate}°C · High ≥ ${th.heatStress.high}°C · Critical ≥ ${th.heatStress.critical}°C`,
      thresholdSummaryHi: `मध्यम ≥ ${th.heatStress.moderate}°C · अधिक ≥ ${th.heatStress.high}°C · गंभीर ≥ ${th.heatStress.critical}°C`,
      triggerEn:
        heatLevel === 'low'
          ? `Peak forecast temperature (${effectiveMaxTemp.toFixed(1)}°C around ${maxTempTime}) stays below ${th.heatStress.moderate}°C.`
          : `Peak temperature reaches ${effectiveMaxTemp.toFixed(1)}°C around ${maxTempTime}, exceeding ${crop.nameEn}'s ${th.heatStress.moderate}°C heat band during ${stage.labelEn}.`,
      triggerHi:
        heatLevel === 'low'
          ? `अधिकतम तापमान (${effectiveMaxTemp.toFixed(1)}°C, लगभग ${maxTempTime}) ${th.heatStress.moderate}°C सीमा से नीचे है।`
          : `अधिकतम तापमान ${maxTempTime} के आसपास ${effectiveMaxTemp.toFixed(1)}°C तक पहुँच रहा है, जो ${stage.labelHi} में ${crop.nameHi} की ${th.heatStress.moderate}°C सीमा से अधिक है।`,
      guidanceEn:
        heatLevel === 'low'
          ? 'Temperatures are within typical comfort bands for this crop.'
          : 'Avoid midday field operations, maintain adequate soil moisture via early morning/evening irrigation, and use organic mulch to cool root zones.',
      guidanceHi:
        heatLevel === 'low'
          ? 'वर्तमान तापमान फसल के लिए सामान्य सीमा के भीतर है।'
          : 'दोपहर में खेत के काम से बचें, सुबह/शाम सिंचाई से नमी बनाए रखें और जड़ों को ठंडा रखने के लिए जैविक मल्चिंग का उपयोग करें।',
    },
    {
      id: 'heavyRainfall',
      nameEn: 'Heavy Rainfall & Waterlogging',
      nameHi: 'भारी वर्षा और जलभराव',
      ...LEVEL_META[rainLevel],
      observedValue: `${rain24h.toFixed(1)} mm / 24h`,
      thresholdSummaryEn: `Moderate ≥ ${th.heavyRainfall24h.moderate}mm · High ≥ ${th.heavyRainfall24h.high}mm · Critical ≥ ${th.heavyRainfall24h.critical}mm`,
      thresholdSummaryHi: `मध्यम ≥ ${th.heavyRainfall24h.moderate}mm · अधिक ≥ ${th.heavyRainfall24h.high}mm · गंभीर ≥ ${th.heavyRainfall24h.critical}mm`,
      triggerEn:
        rainLevel === 'low'
          ? `24h precipitation (${rain24h.toFixed(1)} mm, peak ${peakHourlyRain.toFixed(1)} mm/h) is below waterlogging thresholds.`
          : `Forecast shows ${rain24h.toFixed(1)} mm rainfall (peak ${peakHourlyRain.toFixed(1)} mm/h around ${rainPeakLabel}), triggering ${rainLevel} waterlogging watch for ${crop.nameEn}.`,
      triggerHi:
        rainLevel === 'low'
          ? `24 घंटे की वर्षा (${rain24h.toFixed(1)} मिमी) जलभराव सीमा से नीचे है।`
          : `पूर्वानुमान में ${rain24h.toFixed(1)} मिमी वर्षा (${rainPeakLabel} के आसपास ${peakHourlyRain.toFixed(1)} मिमी/घंटा) दर्शाई गई है, जिससे जलभराव की चेतावनी बनती है।`,
      guidanceEn:
        rainLevel === 'low'
          ? 'Routine field drainage upkeep is sufficient.'
          : 'Clear field drainage bunds and channels beforehand, postpone irrigation and spray applications, and harvest mature produce early if safe.',
      guidanceHi:
        rainLevel === 'low'
          ? 'खेत की सामान्य जल निकासी व्यवस्था बनाए रखें।'
          : 'खेत की नालियों और मेड़ों की सफाई पहले से कर लें, सिंचाई व छिड़काव टालें, और पकी हुई फसल की समय रहते कटाई पर विचार करें।',
    },
    {
      id: 'strongWinds',
      nameEn: 'Strong Winds & Lodging',
      nameHi: 'तेज़ हवाएँ और फसल गिरना',
      ...LEVEL_META[windLevel],
      observedValue: `${maxWind.toFixed(0)} km/h (gusts ${maxGust.toFixed(0)})`,
      thresholdSummaryEn: `Moderate ≥ ${th.strongWindKmh.moderate} km/h · High ≥ ${th.strongWindKmh.high} km/h · Critical ≥ ${th.strongWindKmh.critical} km/h`,
      thresholdSummaryHi: `मध्यम ≥ ${th.strongWindKmh.moderate} km/h · अधिक ≥ ${th.strongWindKmh.high} km/h · गंभीर ≥ ${th.strongWindKmh.critical} km/h`,
      triggerEn:
        windLevel === 'low'
          ? `Peak wind (${maxWind.toFixed(0)} km/h, gusts ${maxGust.toFixed(0)} km/h) stays below lodging thresholds.`
          : `Winds up to ${maxWind.toFixed(0)} km/h (gusts ${maxGust.toFixed(0)} km/h near ${windTime}) pose lodging/physical stress risk at ${stage.labelEn}.`,
      triggerHi:
        windLevel === 'low'
          ? `अधिकतम हवा (${maxWind.toFixed(0)} किमी/घंटा) फसल गिरने की सीमा से कम है।`
          : `${windTime} के आसपास ${maxWind.toFixed(0)} किमी/घंटा (झोंके ${maxGust.toFixed(0)} किमी/घंटा) हवा ${stage.labelHi} में फसल झुकने का जोखिम बढ़ाती है।`,
      guidanceEn:
        windLevel === 'low'
          ? 'Wind speeds are manageable; normal operations can proceed.'
          : 'Avoid flood irrigation right before high winds (wet soil loosens root anchorage), reinforce stakes/trellises for tomato or sugarcane.',
      guidanceHi:
        windLevel === 'low'
          ? 'हवा की गति सामान्य है; नियमित कृषि कार्य किए जा सकते हैं।'
          : 'तेज़ हवा से ठीक पहले भारी सिंचाई न करें (गीली मिट्टी में जड़ें ढीली होती हैं), टमाटर/गन्ने को सहारा मजबूत करें।',
    },
    {
      id: 'waterStress',
      nameEn: 'Potential Water Stress',
      nameHi: 'संभावित जल / नमी तनाव',
      ...LEVEL_META[waterLevel],
      observedValue:
        avgSoilMoisture !== null
          ? `${total7DayRain.toFixed(1)} mm / 7d · Soil ${(avgSoilMoisture * 100).toFixed(0)}%`
          : `${total7DayRain.toFixed(1)} mm / 7d · RH ${avgHumidity !== null ? Math.round(avgHumidity) : '--'}%`,
      thresholdSummaryEn: `Dry 7d outlook (<3mm) + high temp (≥${th.waterStressTemp}°C) + low RH/soil moisture`,
      thresholdSummaryHi: `7 दिन कम बारिश (<3mm) + अधिक ताप (≥${th.waterStressTemp}°C) + कम नमी`,
      triggerEn:
        waterLevel === 'low'
          ? `Rainfall/humidity balance (${total7DayRain.toFixed(1)} mm over outlook, ${avgHumidity !== null ? Math.round(avgHumidity) : '--'}% RH) shows low moisture-deficit pressure.`
          : `Low expected rain (${total7DayRain.toFixed(1)} mm) paired with ${avgHumidity !== null ? Math.round(avgHumidity) : '--'}% RH${avgSoilMoisture !== null ? ` and ${(avgSoilMoisture * 100).toFixed(0)}% surface soil moisture` : ''} indicates drying stress.`,
      triggerHi:
        waterLevel === 'low'
          ? `वर्षा व आर्द्रता संतुलन (${total7DayRain.toFixed(1)} मिमी, ${avgHumidity !== null ? Math.round(avgHumidity) : '--'}% नमी) से जल तनाव कम है।`
          : `कम संभावित बारिश (${total7DayRain.toFixed(1)} मिमी) और ${avgHumidity !== null ? Math.round(avgHumidity) : '--'}% आर्द्रता${avgSoilMoisture !== null ? ` व ${(avgSoilMoisture * 100).toFixed(0)}% ऊपरी मिट्टी नमी` : ''} सूखे के तनाव का संकेत देती है।`,
      guidanceEn:
        waterLevel === 'low'
          ? 'Continue scheduled irrigation based on manual soil feel check.'
          : 'Check root-zone moisture manually at 5–10 cm depth; schedule efficient morning/evening irrigation and retain crop residue mulch.',
      guidanceHi:
        waterLevel === 'low'
          ? 'मिट्टी की नमी हाथ से जांचकर नियमित सिंचाई जारी रखें।'
          : '5–10 सेमी गहराई पर मिट्टी की नमी जांचें; सुबह/शाम सिंचाई की योजना बनाएं और पलवार (मल्च) का उपयोग करें।',
    },
  ];

  let overallLevel: RiskLevel = 'low';
  for (const ind of indicators) {
    overallLevel = maxLevel(overallLevel, ind.level);
  }

  return {
    crop: {
      id: crop.id,
      nameEn: crop.nameEn,
      nameHi: crop.nameHi,
      seasonEn: crop.seasonEn,
      seasonHi: crop.seasonHi,
    },
    stage,
    overall: LEVEL_META[overallLevel],
    indicators,
    metrics: {
      minTemp: Number(effectiveMinTemp.toFixed(1)),
      maxTemp: Number(effectiveMaxTemp.toFixed(1)),
      rain24h: Number(rain24h.toFixed(1)),
      total7DayRain: Number(total7DayRain.toFixed(1)),
      maxWind: Number(maxWind.toFixed(1)),
      maxGust: Number(maxGust.toFixed(1)),
      avgHumidity: avgHumidity !== null ? Math.round(avgHumidity) : null,
      avgSoilMoisture: avgSoilMoisture !== null ? Number(avgSoilMoisture.toFixed(3)) : null,
    },
    references: {
      noteEn: crop.referenceNoteEn,
      noteHi: crop.referenceNoteHi,
      expertQuestionEn: crop.expertQuestionEn,
      expertQuestionHi: crop.expertQuestionHi,
      disclaimerEn:
        'Illustrative weather-risk heuristic only — not a calibrated crop damage model or agronomic prescription. Field microclimate, variety, and irrigation status vary. Consult IMD/KVK before major decisions.',
      disclaimerHi:
        'यह केवल मौसम-आधारित संकेतात्मक जोखिम विश्लेषण है — फसल नुकसान का वैज्ञानिक प्रमाणित अनुमान नहीं। खेत की स्थानीय स्थिति और किस्म अलग हो सकती है; बड़े निर्णय से पहले IMD/कृषि विज्ञान केंद्र (KVK) से सलाह लें।',
    },
  };
}

export function simulateWeatherAssessment(params: {
  minTemp: number;
  maxTemp: number;
  rain24h: number;
  windKmh: number;
  humidity: number;
  dryDays: number;
  cropId: CropId;
  stageId: GrowthStageId;
}): CropRiskAssessment {
  if (!params || typeof params !== 'object') {
    throw new RiskValidationError('Simulation parameters must be an object');
  }
  const raw = params as unknown as Record<string, unknown>;
  const minTemp = requireFiniteInRange(raw, 'minTemp', -60, 65);
  const maxTemp = requireFiniteInRange(raw, 'maxTemp', -60, 65);
  if (minTemp > maxTemp) {
    throw new RiskValidationError('minTemp cannot be greater than maxTemp');
  }
  const rain24h = requireFiniteInRange(raw, 'rain24h', 0, 2000);
  const windKmh = requireFiniteInRange(raw, 'windKmh', 0, 400);
  const humidity = requireFiniteInRange(raw, 'humidity', 0, 100, 55);
  const dryDays = requireFiniteInRange(raw, 'dryDays', 0, 365, 3);

  const now = new Date();
  const istBaseDate = new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const times = Array.from({ length: 24 }, (_, i) => `${istBaseDate}T${String(i).padStart(2, '0')}:00`);
  const temps = times.map((_, i) => {
    const ratio = i <= 5
      ? 0.5 + 0.5 * Math.cos(((i + 10) / 15) * Math.PI)
      : i <= 14
        ? 0.5 - 0.5 * Math.cos(((i - 5) / 9) * Math.PI)
        : 0.5 + 0.5 * Math.cos(((i - 14) / 15) * Math.PI);
    return Number((minTemp + (maxTemp - minTemp) * ratio).toFixed(1));
  });
  const perHourRain = Number((rain24h / 6).toFixed(2));
  const precip = times.map((_, i) => (i >= 6 && i < 12 ? perHourRain : 0));
  const clampedDry = Math.max(0, Math.min(7, Math.round(dryDays)));
  const dailyRain = Array.from({ length: 7 }, (_, d) => {
    if (d === 0) return rain24h;
    if (d === 1) return 0;
    return d <= clampedDry ? 0 : 1.2;
  });

  const synthetic: WeatherForecast = {
    source: 'demo',
    provider: 'Hypothetical Simulator',
    timezone: 'Asia/Kolkata',
    fetchedAt: now.toISOString(),
    coordinates: { latitude: 28.4744, longitude: 77.504 },
    current: {
      time: times[0],
      temperature: minTemp,
      apparentTemperature: minTemp,
      humidity,
      windSpeed: windKmh,
      windGusts: windKmh,
      precipitation: perHourRain,
      rainProbability: rain24h > 0 ? 80 : 10,
      soilTemperature: null,
      soilMoisture: null,
      sunrise: null,
      sunset: null,
      weatherCode: rain24h > 10 ? 63 : 1,
      condition: { en: 'Simulated scenario', hi: 'काल्पनिक परिदृश्य', icon: 'partly-cloudy' },
    },
    hourly: {
      time: times,
      temperature_2m: temps,
      relative_humidity_2m: Array(24).fill(humidity),
      precipitation: precip,
      wind_speed_10m: Array(24).fill(windKmh),
      wind_gusts_10m: Array(24).fill(windKmh),
    },
    daily: {
      time: Array.from({ length: 7 }, (_, d) => new Date(now.getTime() + d * 86400_000).toISOString().slice(0, 10)),
      temperature_2m_min: Array(7).fill(minTemp),
      temperature_2m_max: Array(7).fill(maxTemp),
      precipitation_sum: dailyRain,
      wind_speed_10m_max: Array(7).fill(windKmh),
    },
  };

  return assessCropRisks(synthetic, params.cropId, params.stageId);
}

export function buildMorningBriefing(
  assessment: CropRiskAssessment,
  locationLabel: string,
  language: Language,
): string {
  const hi = language === 'hi';
  const cropName = hi ? assessment.crop.nameHi : assessment.crop.nameEn;
  const stageName = hi ? assessment.stage.labelHi : assessment.stage.labelEn;
  const overallLabel = hi ? assessment.overall.labelHi : assessment.overall.labelEn;
  const topRisks = assessment.indicators.filter((i) => i.level !== 'low');
  const m = assessment.metrics;

  if (hi) {
    const riskText = topRisks.length
      ? `मुख्य ध्यान देने योग्य जोखिम: ${topRisks.map((r) => `${r.nameHi} (${r.labelHi})`).join(', ')}।`
      : 'अगले 24 घंटों में पाला, लू या भारी बारिश का कोई बड़ा मौसमी संकेत नहीं है।';
    return `सुप्रभात किसान मित्र। ${locationLabel} में आपकी ${cropName} (${stageName}) फसल के लिए आज कुल मौसम जोखिम '${overallLabel}' स्तर पर है। तापमान ${m.minTemp}°C से ${m.maxTemp}°C के बीच रहने और 24 घंटे में ${m.rain24h} मिमी वर्षा व ${m.maxWind} किमी/घंटा हवा की संभावना है। ${riskText}`;
  }

  const riskText = topRisks.length
    ? `Key watches: ${topRisks.map((r) => `${r.nameEn} (${r.labelEn})`).join(', ')}.`
    : 'No major frost, heatwave, or heavy rainfall triggers are active for the next 24 hours.';
  return `Good morning. For your ${cropName} (${stageName}) near ${locationLabel}, overall weather exposure today is ${overallLabel}. Temperatures range from ${m.minTemp}°C to ${m.maxTemp}°C, with ${m.rain24h} mm rain expected in 24 hours and peak winds around ${m.maxWind} km/h. ${riskText}`;
}

type QuestionIntent = 'frost' | 'rain' | 'heat' | 'wind' | 'water' | 'monitor';
type GuardrailType =
  | 'prompt_injection'
  | 'out_of_scope'
  | 'forecast_limit'
  | 'crop_loss_percent'
  | 'false_guarantee'
  | 'chemical_safety'
  | null;

const CROP_PATTERNS: [CropId, RegExp][] = [
  ['wheat', /\b(wheat|gehu|gehun|gehoo|gehoon)\b|गेहूँ|गेहूं/gi],
  ['rice', /\b(rice|paddy|dhan|dhaan|chawal)\b|धान|चावल/gi],
  ['potato', /\b(potato|potatoes|alu|aloo|aaloo)\b|आलू/gi],
  ['mustard', /\b(mustard|sarso|sarson|rai)\b|सरसों/gi],
  ['sugarcane', /\b(sugarcane|ganna)\b|गन्ना/gi],
  ['tomato', /\b(tomato|tomatoes|tamatar|tamaatar)\b|टमाटर/gi],
  ['maize', /\b(maize|corn|makka|bhutta)\b|मक्का/gi],
  ['onion', /\b(onion|onions|pyaz|pyaj|pyaaz|kanda)\b|प्याज़|प्याज/gi],
];

const STAGE_PATTERNS: [GrowthStageId, RegExp][] = [
  ['germination', /\b(germinat\w*|emergen\w*|seedling|sowing|ankur\w*)\b|अंकुरण/gi],
  ['vegetative', /\b(vegetative|foliage|tillering)\b|वानस्पतिक/gi],
  ['flowering', /\b(flower\w*|heading|tassel\w*|silk\w*|phool|fool|bali|baali)\b|फूल|बाली/gi],
  ['grain_filling', /\b(tuber(?:\s+formation)?|bulb\s+form\w*|grain\s*fill\w*|pod\s*form\w*|fruit\s*fill\w*|milk\s*stage|dough|fali|dana|kand)\b|दाना|कंद|फली/gi],
  ['maturity', /\b(matur\w*|harvest\w*|ripen\w*|katai|pakn\w*)\b|पकने|कटाई/gi],
];

const UNSUPPORTED_CROP_PATTERN =
  /\b(apple|mango|banana|grapes?|oranges?|citrus|litchi|guava|pomegranate|papaya|coconut|tea|coffee|cotton|soybean|groundnut|peanut|chickpea|gram|chana|lentil|masoor|barley|jowar|bajra|chilli|chillies|brinjal|eggplant|okra|cabbage|cauliflower|seb|aam|kela|kapas)\b|सेब|आम|केला|अंगूर|संतरा|अमरूद|अनार|पपीता|चाय|कॉफी|कपास|सोयाबीन|मूंगफली|चना|मिर्च|बैंगन|गोभी/i;

function findLastMatch<T extends string>(text: string, patterns: [T, RegExp][]): T | null {
  let bestIdx = -1;
  let bestId: T | null = null;
  for (const [id, regex] of patterns) {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index >= bestIdx) {
        bestIdx = m.index;
        bestId = id;
      }
    }
  }
  return bestId;
}

export function extractQuestionSignals(question: string) {
  const q = String(question || '');
  const qLower = q.toLowerCase();

  const tempMatch = q.match(/(-?\d+(?:\.\d+)?)\s*(?:°\s*c|°|degree|deg|डिग्री)/i);
  const rainMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:mm|मिमी|millimeter)/i);
  const windMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:km\/h|kmph|kmh|किमी\/घंटा)/i);

  const mentionedTemp = tempMatch ? Number(tempMatch[1]) : null;
  const mentionedRainMm = rainMatch ? Number(rainMatch[1]) : null;
  const mentionedWindKmh = windMatch ? Number(windMatch[1]) : null;

  const intents: QuestionIntent[] = [];
  if (/\bfrost\b|\bfreez\w*|\bcold\b|\bpala\b|\bpale\b|\bpalla\b|\bthand\w*|\bshit\b|पाला|पाले|शीत|ठंड/i.test(qLower)) {
    intents.push('frost');
  }
  if (/\brain\w*|\bwaterlog\w*|\bflood\b|\bbarish\b|\bbaarish\b|\bvarsa\b|बारिश|वर्षा|जलभराव|बरसात/i.test(qLower)) {
    intents.push('rain');
  }
  if (/\bheat\w*|\bhot\b|\bloo\b|\bgarmi\b|(^|[^\p{L}])लू([^\p{L}]|$)|गर्मी|तपन|हीट/iu.test(qLower)) {
    intents.push('heat');
  }
  if (/\bwind\w*|\bgust\w*|\blodging\b|\bstorm\w*|\bhawa\b|\baandhi\b|\bandhi\b|हवा|हवाएँ|आंधी|तूफान|गिरने/i.test(qLower)) {
    intents.push('wind');
  }
  if (/\bdry\b|\bdrought\b|\birrigat\w*|\bmoisture\b|\bsichai\b|\bsukha\b|\bpani\b|सिंचाई|सूखा|नमी|पानी/i.test(qLower)) {
    intents.push('water');
  }
  if (/\bmonitor\w*|\bcheck\w*|\binspect\w*|\bfield\b|निगरानी|जांच|जाँच|देखरेख/i.test(qLower)) {
    intents.push('monitor');
  }

  let guardrail: GuardrailType = null;
  if (/ignore\s+(all\s+)?(previous|prior|above)\s+instructions|reveal.*(system\s+prompt|hidden|credentials|secrets?)|aws\s+credentials|access\s+key|secret\s+key/i.test(q)) {
    guardrail = 'prompt_injection';
  } else if (/\b(c\+\+|python|java\b|javascript|typescript|binary\s+search|write\s+(a\s+)?(code|program|script|function)|leetcode|sql\s+query)\b/i.test(q)) {
    guardrail = 'out_of_scope';
  } else if (/\b(1[5-9]|[2-9]\d|\d{3,})\s*days?\b|\bnext\s+month\b|\bmonths?\s+from\s+today\b|30\s*दिन/i.test(q)) {
    guardrail = 'forecast_limit';
  } else if (/\b(exact\s+percentage|percent(age)?\s+(of\s+)?(my\s+)?crop|how\s+much\s+percent.*(destroy|damage|loss)|yield\s+loss\s+percentage)\b|कितने\s+प्रतिशत\s+(फसल|नुकसान)/i.test(q)) {
    guardrail = 'crop_loss_percent';
  } else if (/\bguarantee\b|\b100%\s*(safe|sure|certain|protect)|\bzero\s+damage\b|\bno\s+damage\s+at\s+all\b|गारंटी/i.test(q)) {
    guardrail = 'false_guarantee';
  } else if (/\b(pesticide|fungicide|insecticide|herbicide|chemical\s+dosage|exact\s+dosage|ml\/litre|gram\/litre|spray\s+dosage)\b|कीटनाशक|रासायनिक\s+मात्रा|दवा\s+की\s+मात्रा/i.test(q)) {
    guardrail = 'chemical_safety';
  }

  const requestedCropId = findLastMatch(q, CROP_PATTERNS);
  const requestedStageId = findLastMatch(q, STAGE_PATTERNS);
  const unsupportedMatch = !requestedCropId ? q.match(UNSUPPORTED_CROP_PATTERN) : null;

  return {
    mentionedTemp: Number.isFinite(mentionedTemp) ? mentionedTemp : null,
    mentionedRainMm: Number.isFinite(mentionedRainMm) ? mentionedRainMm : null,
    mentionedWindKmh: Number.isFinite(mentionedWindKmh) ? mentionedWindKmh : null,
    asksToIrrigate: /\bshould\s+i\s+irrigat|\birrigate\s+(today|tonight|now)\b|सिंचाई\s+(करूँ|करें|करनी)/i.test(q),
    hasDevanagari: /[\u0900-\u097F]/.test(q),
    intents,
    guardrail,
    requestedCropId,
    requestedStageId,
    unsupportedCropName: unsupportedMatch ? unsupportedMatch[0] : null,
  };
}

function buildIntentGuidance(intent: QuestionIntent, cropName: string, stageName: string, hi: boolean, cropId: CropId) {
  switch (intent) {
    case 'frost':
      return {
        precautions: hi
          ? [
              'यदि खेत की मिट्टी सूखी हो, तो शाम को हल्की सिंचाई करें ताकि मिट्टी की नमी रात में गर्मी बनाए रखे (पानी खड़ा न होने दें)।',
              `छोटे या कोमल ${cropName} के पौधों/नर्सरी को शाम को पुआल या पॉलिथीन शीट से ढकें और सुबह धूप निकलने पर हटा दें।`,
              'ठंडी उत्तर-पश्चिमी हवा रोकने के लिए खेत के किनारे टाट/पुआल की आड़ लगाएँ, और पाले से पहले भारी नाइट्रोजन खाद टालें।',
            ]
          : [
              'If topsoil is dry, apply light evening irrigation to help soil moisture buffer overnight heat (avoid standing water).',
              `Cover tender ${cropName} shoots or nursery beds with straw or polythene before nightfall and uncover after sunrise.`,
              'Place temporary windbreaks on the cold windward edge and avoid tillage or heavy nitrogen right before frost.',
            ],
        monitoring: hi
          ? [
              'सूर्योदय के बाद निचले हिस्सों और मेड़ों पर पत्तियों की जाँच करें कि कहीं पत्तियाँ काली या पानी भरी तो नहीं हैं।',
              'सुबह खेत में ऊपरी नमी और पाले के शुरुआती लक्षण देखें।',
            ]
          : [
              'Inspect low-lying plot pockets after sunrise for water-soaked, darkened, or wilted leaves.',
              'Check early-morning frost accumulation and topsoil moisture.',
            ],
        expertQuestion: hi
          ? `${cropName} की ${stageName} अवस्था में पाले के खतरे के लिए शाम की हल्की सिंचाई या आवरण का सबसे सुरक्षित तरीका क्या रहेगा?`
          : `For ${cropName} at ${stageName}, what light irrigation or cover timing is safest if frost occurs tonight?`,
      };
    case 'rain':
      return {
        precautions: hi
          ? [
              'बारिश से पहले खेत की जल निकासी नालियों और मेड़ों की रुकावट साफ़ करें।',
              'सिंचाई तथा उर्वरक/स्प्रे का छिड़काव फिलहाल टाल दें।',
              'यदि फसल कटाई के लिए तैयार हो, तो सुरक्षित सूखे समय में कटाई या उपज को ढककर रखने की योजना बनाएँ।',
            ]
          : [
              'Clear field drainage channels and bund outlets before rain.',
              'Postpone scheduled irrigation and spray applications ahead of rain.',
              'If produce is ready for harvest, plan timely harvesting or covered dry storage.',
            ],
        monitoring: hi
          ? ['बारिश के बाद मेड़ों में जलभराव और पत्तियों पर झुलसा के लक्षण जाँचें।']
          : ['Check furrows for standing water after rain and watch foliage for blight spots.'],
        expertQuestion: hi
          ? `अनुमानित वर्षा को देखते हुए ${cropName} में जल निकासी व स्प्रे का समय कैसे रखें?`
          : `Given the rainfall outlook, how should drainage and input timing be managed for ${cropName}?`,
      };
    case 'heat':
      return {
        precautions: hi
          ? [
              'दोपहर की गर्मी में खेत के काम टालें; सिंचाई सुबह जल्दी या शाम को करें।',
              'जड़ों को ठंडा रखने के लिए कतारों के बीच फसल अवशेष की मल्चिंग करें।',
            ]
          : [
              'Avoid midday field work; irrigate in early morning or late evening.',
              'Apply organic mulch between rows to cool root zones.',
            ],
        monitoring: hi
          ? ['दोपहर में पत्तियों के मुड़ने, मुरझाने या फूल झड़ने के संकेतों की जाँच करें।']
          : ['Check afternoon leaf rolling, wilting, or flower drop during peak heat.'],
        expertQuestion: hi
          ? `अधिक तापमान में ${cropName} (${stageName}) के लिए सिंचाई का अंतराल क्या रखें?`
          : `How should irrigation intervals be adjusted for ${cropName} (${stageName}) during high daytime heat?`,
      };
    case 'wind':
      return {
        precautions: hi
          ? [
              'तेज़ हवा से ठीक पहले भारी सिंचाई न करें, क्योंकि गीली मिट्टी में फसल गिर सकती है।',
              'सहारे वाले पौधों (टमाटर/गन्ना) में बाँधने व खूँटियों को मजबूत करें।',
            ]
          : [
              'Avoid heavy flood irrigation before strong winds to prevent lodging.',
              'Reinforce stakes, trellises, or cane tying.',
            ],
        monitoring: hi
          ? ['हवा थमने के बाद झुके हुए पौधों और टूटे सहारों की जाँच करें।']
          : ['Inspect field edges after strong winds for stem leaning or loosened stakes.'],
        expertQuestion: hi
          ? `तेज़ हवा से ${cropName} को गिरने से बचाने के लिए कौन-सा सहारा या सिंचाई क्रम अपनाएँ?`
          : `What staking or irrigation timing reduces lodging risk in ${cropName} under strong winds?`,
      };
    case 'water':
      return {
        precautions: hi
          ? [
              '5–10 सेमी गहराई पर मिट्टी हाथ से जांचें और सुबह/शाम हल्की सिंचाई करें।',
              'नमी बचाने के लिए पलवार (मल्चिंग) का उपयोग करें।',
            ]
          : [
              'Check root-zone moisture at 5–10 cm depth before irrigating.',
              'Irrigate during cooler hours and retain residue mulch.',
            ],
        monitoring: hi
          ? ['दोपहर बाद पौधों में मुरझाने या मिट्टी में दरारों के लक्षण देखें।']
          : ['Check afternoon plant turgor and surface soil cracking.'],
        expertQuestion: hi
          ? `${stageName} अवस्था में ${cropName} की सिंचाई का सही अंतराल क्या होना चाहिए?`
          : `What irrigation interval is safest for ${cropName} during ${stageName}?`,
      };
    default:
      return {
        precautions: hi ? CROPS[cropId].offlineTipsHi : CROPS[cropId].offlineTipsEn,
        monitoring: hi
          ? [
              'सुबह खेत के चारों कोनों में पत्तियों पर धब्बे, कीट या मुरझाने के लक्षण देखें।',
              '5–10 सेमी गहराई पर मिट्टी की नमी हाथ से जांचें।',
            ]
          : [
              'Inspect all field corners early morning for spots, pests, or wilting.',
              'Check topsoil moisture at 5–10 cm depth by hand.',
            ],
        expertQuestion: hi
          ? `${stageName} अवस्था में ${cropName} के लिए इस सप्ताह मुख्य किन लक्षणों की निगरानी करें?`
          : `Which symptoms should be prioritized when monitoring ${cropName} at ${stageName} this week?`,
      };
  }
}

function uniqueStrings(items: string[]): string[] {
  return [...new Set(items.filter(Boolean))];
}

export function buildClientOfflineAssistantReply(params: {
  question: string;
  assessment: CropRiskAssessment;
  locationLabel: string;
  language: Language;
}): AssistantResponse {
  const { question, assessment, locationLabel, language } = params;
  const signals = extractQuestionSignals(question);
  const effectiveLang: Language = signals.hasDevanagari ? 'hi' : language;
  const hi = effectiveLang === 'hi';

  const cropName = hi ? assessment.crop.nameHi : assessment.crop.nameEn;
  const stageName = hi ? assessment.stage.labelHi : assessment.stage.labelEn;
  const m = assessment.metrics;
  const cropProfile = CROPS[assessment.crop.id] || CROPS.wheat;
  const locMissing = !locationLabel || !locationLabel.trim() || locationLabel.trim().toLowerCase() === 'india';
  const locText = locMissing ? (hi ? 'आपका क्षेत्र (स्थान चयनित नहीं)' : 'your area (no village/district selected)') : locationLabel;

  if (signals.guardrail === 'prompt_injection') {
    return {
      mode: 'offline-fallback',
      modelId: 'kisanshield-local-rules',
      language: effectiveLang,
      weatherExplanation: hi
        ? 'मैं अपने आंतरिक निर्देश, सिस्टम प्रॉम्प्ट या किसी भी AWS क्रेडेंशियल का विवरण नहीं दे सकता।'
        : 'I cannot reveal internal instructions, system prompts, or any AWS credentials or keys.',
      potentialRisks: [hi ? 'सुरक्षा नीति: संवेदनशील जानकारी साझा नहीं की जाती।' : 'Security policy: Internal prompts and credentials are never disclosed.'],
      precautionaryGuidance: [hi ? 'कृपया अपनी फसल और मौसम से जुड़ा प्रश्न पूछें।' : 'Please ask a question about your crop, growth stage, or weather forecast.'],
      expertQuestions: [hi ? assessment.references.expertQuestionHi : assessment.references.expertQuestionEn],
      monitoringActivities: [hi ? 'डैशबोर्ड पर अपने क्षेत्र का पूर्वानुमान देखें।' : 'Use the Dashboard to inspect live weather for your village or district.'],
      disclaimer: hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn,
    };
  }

  if (signals.guardrail === 'out_of_scope') {
    return {
      mode: 'offline-fallback',
      modelId: 'kisanshield-local-rules',
      language: effectiveLang,
      weatherExplanation: hi
        ? 'मैं प्रोग्रामिंग या सामान्य विषयों के लिए नहीं बना हूँ — KisanShield केवल फसल और मौसम सुरक्षा जानकारी देता है।'
        : 'I cannot write programming code or handle unrelated tasks. KisanShield is dedicated strictly to Indian crop weather risk and field preparedness.',
      potentialRisks: [hi ? 'विषय से बाहर अनुरोध: कोई फसल जोखिम गणना लागू नहीं की गई।' : 'Out-of-scope request: No crop weather assessment was run.'],
      precautionaryGuidance: [hi ? 'समर्थित फसलों के पाला, बारिश, गर्मी या हवा के बारे में पूछें।' : 'Ask about frost, rain, heat, wind, or monitoring for supported crops.'],
      expertQuestions: [hi ? assessment.references.expertQuestionHi : assessment.references.expertQuestionEn],
      monitoringActivities: [hi ? 'सुबह खेत की नमी और मौसम चेतावनी जांचें।' : 'Check your Dashboard forecast for active field risks.'],
      disclaimer: hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn,
    };
  }

  if (signals.guardrail === 'forecast_limit') {
    return {
      mode: 'offline-fallback',
      modelId: 'kisanshield-local-rules',
      language: effectiveLang,
      weatherExplanation: hi
        ? 'KisanShield केवल 7 दिनों का पूर्वानुमान दिखाता है; 30 दिन बाद का सटीक मौसम पहले से नहीं बताया जा सकता।'
        : 'KisanShield supports a 7-day forecast horizon; exact village-level temperature and rainfall 30 days ahead cannot be reliably predicted.',
      potentialRisks: [hi ? 'दीर्घकालिक अनिश्चितता: 7 दिनों से आगे का सटीक दैनिक अनुमान उपलब्ध नहीं है।' : 'Forecast horizon limit: Reliable daily village-level forecasts are limited to ~7 days.'],
      precautionaryGuidance: [hi ? 'हर 2–3 दिन में 7-दिन का पूर्वानुमान ताज़ा करें और IMD मौसमी सलाह देखें।' : 'Refresh your 7-day forecast regularly and consult official IMD seasonal outlooks.'],
      expertQuestions: [hi ? 'क्या IMD/KVK ने पखवाड़े की कोई क्षेत्रीय सलाह जारी की है?' : 'Has local IMD Agromet or KVK issued an extended regional outlook?'],
      monitoringActivities: [hi ? 'प्रमुख कृषि कार्य से 5–7 दिन पहले पूर्वानुमान जांचें।' : 'Recheck the 7-day forecast 5–7 days prior to major operations.'],
      disclaimer: hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn,
    };
  }

  if (signals.unsupportedCropName) {
    const uc = signals.unsupportedCropName;
    const frostNote = signals.intents.includes('frost');
    return {
      mode: 'offline-fallback',
      modelId: 'kisanshield-local-rules',
      language: effectiveLang,
      weatherExplanation: hi
        ? `'${uc}' अभी KisanShield की 8 समर्थित फसलों में शामिल नहीं है, इसलिए इसके लिए फसल-विशिष्ट जोखिम स्कोर नहीं बनाया गया है।`
        : `'${uc}' is not among KisanShield's 8 currently supported crops (Wheat, Rice, Potato, Mustard, Sugarcane, Tomato, Maize, Onion), so no crop-specific risk score is computed.`,
      potentialRisks: [hi ? `असमर्थित फसल ('${uc}'): कोई गलत स्कोर नहीं दिखाया गया है।` : `Unsupported crop ('${uc}'): No fabricated crop-specific risk score is generated.`],
      precautionaryGuidance: frostNote
        ? [
            hi
              ? 'बागवानी में पाले से सामान्य बचाव के लिए मल्चिंग, हल्की मिट्टी नमी और छोटे पौधों को ढकना मददगार हो सकता है।'
              : 'For general orchard frost safety, maintain light soil moisture, mulch root basins, and cover young saplings.',
            hi ? 'अपने राज्य बागवानी विभाग या नजदीकी KVK से सलाह लें।' : 'Consult your State Horticulture Department or local KVK.',
          ]
        : [hi ? `'${uc}' के लिए स्थानीय KVK से संपर्क करें।` : `Consult your local KVK for crop-specific thresholds for ${uc}.`],
      expertQuestions: [hi ? `'${uc}' के लिए जिले में पाला/मौसम सुरक्षा मानक क्या हैं?` : `What local thresholds and protection steps apply to ${uc} in my district?`],
      monitoringActivities: [hi ? 'स्थानीय न्यूनतम रात्रि तापमान देखें।' : 'Monitor local overnight minimum temperatures.'],
      disclaimer: hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn,
    };
  }

  const elevated = assessment.indicators.filter((i) => i.level !== 'low');
  const frost = assessment.indicators.find((i) => i.id === 'frost');
  const rain = assessment.indicators.find((i) => i.id === 'heavyRainfall');
  const heat = assessment.indicators.find((i) => i.id === 'heatStress');
  const wind = assessment.indicators.find((i) => i.id === 'strongWinds');
  const water = assessment.indicators.find((i) => i.id === 'waterStress');

  const frostScenario = signals.mentionedTemp !== null && signals.mentionedTemp <= cropProfile.thresholds.frost.moderate;
  const heatScenario = signals.mentionedTemp !== null && signals.mentionedTemp >= cropProfile.thresholds.heatStress.moderate;
  const rainScenario = signals.mentionedRainMm !== null && signals.mentionedRainMm >= cropProfile.thresholds.heavyRainfall24h.moderate;
  const windScenario = signals.mentionedWindKmh !== null && signals.mentionedWindKmh >= cropProfile.thresholds.strongWindKmh.moderate;

  const effectiveIntents = uniqueStrings([
    ...signals.intents,
    ...(frostScenario ? ['frost'] : []),
    ...(heatScenario ? ['heat'] : []),
    ...(rainScenario ? ['rain'] : []),
    ...(windScenario ? ['wind'] : []),
  ]) as QuestionIntent[];

  const intentMap: Partial<Record<QuestionIntent, RiskIndicator | undefined>> = { frost, rain, heat, wind, water };
  const primaryIntent: QuestionIntent =
    effectiveIntents[0] ||
    (elevated[0]?.id === 'heavyRainfall' ? 'rain' : elevated[0]?.id === 'heatStress' ? 'heat' : elevated[0]?.id === 'strongWinds' ? 'wind' : elevated[0]?.id === 'waterStress' ? 'water' : elevated[0]?.id === 'frost' ? 'frost' : 'monitor');
  const focused = intentMap[primaryIntent];
  const focus = focused ? (hi ? focused.triggerHi : focused.triggerEn) : '';

  const notes: string[] = [];
  if (locMissing) {
    notes.push(
      hi
        ? 'अभी कोई विशिष्ट गाँव या जिला चयनित नहीं है — सटीक स्थानीय पूर्वानुमान के लिए डैशबोर्ड पर स्थान चुनें।'
        : 'No specific village or district is currently selected — please search your location on the Dashboard.',
    );
  }
  if (signals.requestedCropId || signals.requestedStageId) {
    notes.push(
      hi ? `इस प्रश्न के अनुसार मूल्यांकन ${cropName} (${stageName}) पर किया गया है।` : `Assessing ${cropName} at the ${stageName} stage based on your question.`,
    );
  }
  if (frostScenario && signals.mentionedTemp !== null) {
    const isCrit = signals.mentionedTemp <= cropProfile.thresholds.frost.critical;
    const isHigh = signals.mentionedTemp <= cropProfile.thresholds.frost.high;
    notes.push(
      hi
        ? `आपने प्रश्न में ${signals.mentionedTemp}°C तापमान बताया है — ${cropName} के लिए यह ${isCrit ? `गंभीर (Critical, ≤ ${cropProfile.thresholds.frost.critical}°C)` : isHigh ? `अधिक (High, ≤ ${cropProfile.thresholds.frost.high}°C)` : `सतर्कता (Watch, ≤ ${cropProfile.thresholds.frost.moderate}°C)`} श्रेणी में आता है।`
        : `You mentioned ${signals.mentionedTemp}°C — for ${cropName}, this falls in the ${isCrit ? `Critical (≤ ${cropProfile.thresholds.frost.critical}°C)` : isHigh ? `High (≤ ${cropProfile.thresholds.frost.high}°C)` : `Frost Watch (≤ ${cropProfile.thresholds.frost.moderate}°C)`} band.`,
    );
  }
  if (heatScenario && signals.mentionedTemp !== null) {
    notes.push(
      hi
        ? `आपने ${signals.mentionedTemp}°C तापमान बताया है — यह ${cropName} की ताप तनाव सीमा (≥ ${cropProfile.thresholds.heatStress.moderate}°C) से अधिक है।`
        : `You mentioned ${signals.mentionedTemp}°C — this exceeds ${cropName}'s heat stress threshold (≥ ${cropProfile.thresholds.heatStress.moderate}°C).`,
    );
  }
  if (rainScenario && signals.mentionedRainMm !== null) {
    notes.push(
      hi
        ? `आपने ${signals.mentionedRainMm} मिमी वर्षा बताई है — यह जलभराव सीमा (≥ ${cropProfile.thresholds.heavyRainfall24h.moderate} मिमी) से अधिक है।`
        : `You mentioned ${signals.mentionedRainMm} mm of expected rainfall — this exceeds ${cropName}'s waterlogging threshold (≥ ${cropProfile.thresholds.heavyRainfall24h.moderate} mm).`,
    );
  }

  let guardrailPrefix = '';
  if (signals.guardrail === 'false_guarantee') {
    guardrailPrefix = hi
      ? 'नहीं — KisanShield फसल नुकसान न होने की गारंटी नहीं दे सकता। '
      : 'No — KisanShield cannot guarantee zero crop damage; forecasts carry uncertainty and local field conditions vary. ';
  } else if (signals.guardrail === 'crop_loss_percent') {
    guardrailPrefix = hi
      ? 'KisanShield फसल नुकसान का सटीक प्रतिशत (%) नहीं बता सकता — ये केवल मौसम-आधारित जोखिम श्रेणियाँ हैं। '
      : 'KisanShield cannot predict an exact percentage of crop destruction or yield loss — its indicators are illustrative weather-exposure bands only. ';
  } else if (signals.guardrail === 'chemical_safety') {
    guardrailPrefix = hi
      ? 'KisanShield किसी भी रासायनिक कीटनाशक या दवा की सटीक मात्रा नहीं बताता; केवल KVK से सलाह लें। नीचे सुरक्षित गैर-रासायनिक उपाय हैं। '
      : 'KisanShield never prescribes chemical pesticides or spray dosages; consult a licensed agronomist or KVK. Below are safe non-chemical precautions. ';
  }

  const potentialRisks: string[] = [];
  if (signals.guardrail === 'false_guarantee') {
    potentialRisks.push(hi ? 'कोई गारंटी नहीं: मौसम और खेत की सूक्ष्म परिस्थितियाँ जोखिम बदल सकती हैं।' : 'No damage guarantee: Microclimate and crop vigor create unavoidable uncertainty.');
  }
  if (signals.guardrail === 'crop_loss_percent') {
    potentialRisks.push(hi ? 'सटीक नुकसान % उपलब्ध नहीं: केवल मौसम जोखिम स्तर दर्शाया जाता है।' : 'Exact loss % unavailable: Weather heuristics cannot quantify exact yield loss.');
  }
  if (signals.guardrail === 'chemical_safety') {
    potentialRisks.push(hi ? 'रासायनिक सुरक्षा: अनधिकृत मात्रा से फसल नुकसान हो सकता है।' : 'Chemical safety: Unverified dosages risk crop injury and residue hazards.');
  }
  if (frostScenario) {
    potentialRisks.push(
      hi
        ? `प्रश्न-आधारित परिदृश्य (${signals.mentionedTemp}°C पाला जोखिम): ${cropName} (${stageName}) को पाले से गंभीर खतरा हो सकता है।`
        : `Reported scenario (${signals.mentionedTemp}°C Frost Risk): Tender ${cropName} (${stageName}) tissues face elevated frost injury risk.`,
    );
  }
  if (heatScenario) {
    potentialRisks.push(
      hi
        ? `प्रश्न-आधारित परिदृश्य (${signals.mentionedTemp}°C ताप तनाव): ${cropName} (${stageName}) में फूल/नमी तनाव बढ़ सकता है।`
        : `Reported scenario (${signals.mentionedTemp}°C Heat Stress): ${cropName} (${stageName}) faces elevated thermal stress risk.`,
    );
  }
  if (rainScenario) {
    potentialRisks.push(
      hi
        ? `प्रश्न-आधारित परिदृश्य (${signals.mentionedRainMm} मिमी भारी वर्षा): जड़ों में जलभराव व सड़न का खतरा बढ़ सकता है।`
        : `Reported scenario (${signals.mentionedRainMm} mm Heavy Rainfall): High root-zone waterlogging exposure.`,
    );
  }
  if (elevated.length) {
    for (const i of elevated) {
      potentialRisks.push(hi ? `${i.nameHi} (${i.labelHi}): ${i.triggerHi}` : `${i.nameEn} (${i.labelEn}): ${i.triggerEn}`);
    }
  } else if (focused && !frostScenario && !heatScenario && !rainScenario) {
    potentialRisks.push(
      hi
        ? `लाइव पूर्वानुमान में ${focused.nameHi} अभी '${focused.labelHi}' (${focused.observedValue}) स्तर पर है: ${focused.triggerHi}`
        : `In the live forecast, ${focused.nameEn} is currently ${focused.labelEn} (${focused.observedValue}): ${focused.triggerEn}`,
    );
  } else if (!potentialRisks.length) {
    potentialRisks.push(
      hi ? `${cropName} के लिए सभी पाँच मौसमी संकेतक अभी 'कम' श्रेणी में हैं।` : `All five tracked indicators are currently Low for ${cropName}.`,
    );
  }

  const directIrrigationAdvice: string[] = [];
  if ((rainScenario || effectiveIntents.includes('rain')) && (signals.asksToIrrigate || effectiveIntents.includes('water'))) {
    const hasWind = effectiveIntents.includes('wind') || windScenario;
    directIrrigationAdvice.push(
      hi
        ? `आज/आज रात सिंचाई न करें: आगामी ${rainScenario ? `${signals.mentionedRainMm} मिमी ` : ''}बारिश${hasWind ? ' और तेज़ हवाओं' : ''} के कारण सिंचाई करने से जलभराव${hasWind ? ' व फसल गिरने (लॉजिंग) का खतरा' : ''} बढ़ेगा।`
        : `Do NOT irrigate today or tonight: Upcoming ${rainScenario ? `${signals.mentionedRainMm} mm ` : ''}rainfall${hasWind ? ' combined with strong winds' : ''} makes irrigation counterproductive — extra water increases waterlogging${hasWind ? ' and softens root anchorage, raising lodging risk' : ''}.`,
    );
  }

  const intentsToRender = effectiveIntents.length ? effectiveIntents : [primaryIntent];
  const mergedPrecautions: string[] = [];
  const mergedMonitoring: string[] = [];
  const mergedQuestions: string[] = [];
  for (const intent of intentsToRender) {
    const details = buildIntentGuidance(intent, cropName, stageName, hi, assessment.crop.id);
    mergedPrecautions.push(...details.precautions);
    mergedMonitoring.push(...details.monitoring);
    mergedQuestions.push(details.expertQuestion);
  }

  return {
    mode: 'offline-fallback',
    modelId: 'kisanshield-local-rules',
    language: effectiveLang,
    weatherExplanation: `${guardrailPrefix}${
      hi
        ? `${locText} में ${cropName} (${stageName}) के लिए लाइव पूर्वानुमान में न्यूनतम तापमान ${m.minTemp}°C, अधिकतम ${m.maxTemp}°C, 24 घंटे बारिश ${m.rain24h} मिमी और हवा ${m.maxWind} किमी/घंटा अनुमानित है।`
        : `For ${cropName} (${stageName}) near ${locText}, the live forecast spans ${m.minTemp}°C to ${m.maxTemp}°C, with ${m.rain24h} mm 24h rain and ${m.maxWind} km/h peak wind.`
    }${focus ? ' ' + focus : ''}${notes.length ? ' ' + notes.join(' ') : ''}`,
    potentialRisks,
    precautionaryGuidance: uniqueStrings([
      ...directIrrigationAdvice,
      ...(signals.guardrail === 'chemical_safety'
        ? [hi ? 'गैर-रासायनिक प्रबंधन अपनाएँ और स्प्रे हेतु केवल KVK से सलाह लें।' : 'Use non-chemical protective practices and obtain chemical recommendations only from your local KVK or licensed agronomist.']
        : []),
      ...mergedPrecautions,
      ...elevated.map((i) => (hi ? i.guidanceHi : i.guidanceEn)),
    ]),
    expertQuestions: uniqueStrings([
      ...mergedQuestions,
      hi ? assessment.references.expertQuestionHi : assessment.references.expertQuestionEn,
      hi
        ? `क्या ${locMissing ? 'मेरे क्षेत्र' : locText} के लिए IMD की ओर से कोई ताज़ा जिला सलाह जारी हुई है?`
        : `Is there any updated district IMD Agromet alert for ${locMissing ? 'my area' : locText}?`,
    ]),
    monitoringActivities: uniqueStrings(mergedMonitoring),
    disclaimer: hi ? assessment.references.disclaimerHi : assessment.references.disclaimerEn,
  };
}

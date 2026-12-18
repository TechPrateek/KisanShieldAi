const { assessCropRisks } = require('../risk-engine');

/**
 * Generates structured bilingual farming guidance using Amazon Bedrock when enabled
 * (ENABLE_BEDROCK=true) and falls back cleanly to a transparent, rule-based advisory
 * generator when Bedrock is disabled or unavailable.
 */

function buildSystemPrompt(language) {
  const langLabel = language === 'hi' ? 'Hindi (simple Devanagari farmer-friendly language)' : 'English (simple, clear farmer-friendly language)';
  return [
    'You are KisanShield AI Advisory Assistant helping Indian farmers understand weather risks.',
    `Respond strictly in ${langLabel}.`,
    'Safety & accuracy rules:',
    '1. Never invent agricultural statistics, crop damage percentages, or scientific claims.',
    '2. Never prescribe chemical pesticides, fungicides, or exact chemical dosages.',
    '3. Keep guidance focused on general, low-risk precautionary agronomic practices (drainage, light irrigation timing, mulching, propping/staking, monitoring) and consulting local Krishi Vigyan Kendra (KVK) or IMD Agromet advisories.',
    '4. Be honest about uncertainty when forecast or field conditions could differ.',
    'Return ONLY valid JSON matching this schema:',
    '{"weatherExplanation":"string","potentialRisks":["string"],"precautionaryGuidance":["string"],"expertQuestions":["string"],"monitoringActivities":["string"]}',
  ].join('\n');
}

function buildRuleBasedAdvisory({ question, cropAssessment, locationLabel, language }) {
  const hi = language === 'hi';
  const qLower = String(question || '').toLowerCase();
  const cropName = hi ? cropAssessment.crop.nameHi : cropAssessment.crop.nameEn;
  const stageName = hi ? cropAssessment.stage.labelHi : cropAssessment.stage.labelEn;
  const m = cropAssessment.metrics;

  const elevated = cropAssessment.indicators.filter((i) => i.level !== 'low');
  const frostInd = cropAssessment.indicators.find((i) => i.id === 'frost');
  const rainInd = cropAssessment.indicators.find((i) => i.id === 'heavyRainfall');
  const heatInd = cropAssessment.indicators.find((i) => i.id === 'heatStress');
  const windInd = cropAssessment.indicators.find((i) => i.id === 'strongWinds');
  const waterInd = cropAssessment.indicators.find((i) => i.id === 'waterStress');

  let focusSummary = '';
  if (/frost|cold|पाला|ठंड/.test(qLower) && frostInd) {
    focusSummary = hi ? frostInd.triggerHi : frostInd.triggerEn;
  } else if (/rain|waterlog|बारिश|वर्षा/.test(qLower) && rainInd) {
    focusSummary = hi ? rainInd.triggerHi : rainInd.triggerEn;
  } else if (/heat|hot|लू|गर्मी/.test(qLower) && heatInd) {
    focusSummary = hi ? heatInd.triggerHi : heatInd.triggerEn;
  } else if (/wind|हवा|आंधी/.test(qLower) && windInd) {
    focusSummary = hi ? windInd.triggerHi : windInd.triggerEn;
  } else if (/dry|water|सिंचाई|नमी/.test(qLower) && waterInd) {
    focusSummary = hi ? waterInd.triggerHi : waterInd.triggerEn;
  }

  const weatherExplanation = hi
    ? `${locationLabel || 'आपके क्षेत्र'} में ${cropName} (${stageName}) के लिए आगामी पूर्वानुमान में न्यूनतम तापमान ${m.minTemp}°C और अधिकतम ${m.maxTemp}°C रहने की संभावना है। 24 घंटे में अनुमानित वर्षा ${m.rain24h} मिमी और हवा की गति ${m.maxWind} किमी/घंटा तक है।${focusSummary ? ' ' + focusSummary : ''}`
    : `For ${cropName} (${stageName}) near ${locationLabel || 'your location'}, the forecast shows temperatures between ${m.minTemp}°C and ${m.maxTemp}°C, up to ${m.rain24h} mm rain over 24 hours, and peak winds near ${m.maxWind} km/h.${focusSummary ? ' ' + focusSummary : ''}`;

  const potentialRisks = elevated.length
    ? elevated.map((ind) => (hi ? `${ind.nameHi} (${ind.labelHi}): ${ind.triggerHi}` : `${ind.nameEn} (${ind.labelEn}): ${ind.triggerEn}`))
    : [
        hi
          ? `वर्तमान मौसम डेटा के आधार पर ${cropName} के लिए सभी पाँच मुख्य मौसमी जोखिम 'कम' श्रेणी में हैं। फिर भी स्थानीय खेत की नमी पर नज़र रखें।`
          : `All five tracked weather indicators are currently in the Low band for ${cropName}. Local field microclimate may still vary.`,
      ];

  const precautionaryGuidance = elevated.length
    ? elevated.map((ind) => (hi ? ind.guidanceHi : ind.guidanceEn))
    : [
        hi
          ? 'नियमित खेत निरीक्षण जारी रखें, जल निकासी नालियाँ साफ़ रखें और सिंचाई से पहले मिट्टी की नमी हाथ से जांचें।'
          : 'Continue routine field checks, keep drainage channels clear, and verify topsoil moisture by hand before irrigating.',
        hi
          ? 'किसी भी रासायनिक छिड़काव से पहले अपने स्थानीय कृषि विज्ञान केंद्र (KVK) से अनुशंसा अवश्य लें।'
          : 'Consult your nearest Krishi Vigyan Kendra (KVK) or agriculture officer before applying any crop inputs.',
      ];

  const expertQuestions = [
    hi ? cropAssessment.references.expertQuestionHi : cropAssessment.references.expertQuestionEn,
    hi
      ? `क्या ${locationLabel || 'मेरे क्षेत्र'} के लिए IMD की ओर से कोई ताज़ा जिला-स्तरीय कृषि मौसम सलाह (Agromet) जारी हुई है?`
      : `Is there any updated district-level IMD Agromet advisory for ${locationLabel || 'my area'} this week?`,
    hi
      ? `${stageName} अवस्था में ${cropName} की किस्म के अनुसार सिंचाई का सही अंतराल क्या होना चाहिए?`
      : `What irrigation timing is safest for my ${cropName} variety at the ${stageName} stage?`,
  ];

  const monitoringActivities = hi
    ? [
        'सुबह के समय खेत के निचले हिस्सों में पत्तियों पर ओस, पाले या झुलसा के शुरुआती लक्षण देखें।',
        '5–10 सेमी गहराई पर मिट्टी की नमी जांचें कि जड़ क्षेत्र में पानी कम या अधिक तो नहीं है।',
        'खेत की मेड़ों और जल निकासी नालियों में किसी रुकावट की जाँच करें।',
      ]
    : [
        'Inspect lower field pockets early in the morning for frost, leaf wilting, or standing moisture.',
        'Check soil moisture at 5–10 cm root depth before scheduling irrigation.',
        'Verify field bunds and drainage outlets are unobstructed ahead of any rain.',
      ];

  return {
    mode: 'rule-based-fallback',
    modelId: 'kisanshield-deterministic-agromet-rules',
    language,
    weatherExplanation,
    potentialRisks,
    precautionaryGuidance,
    expertQuestions,
    monitoringActivities,
    disclaimer: hi ? cropAssessment.references.disclaimerHi : cropAssessment.references.disclaimerEn,
  };
}

async function generateAssistantResponse({
  question,
  cropId = 'wheat',
  growthStage = 'vegetative',
  weatherData,
  locationLabel = 'India',
  language = 'en',
}) {
  const cropAssessment = assessCropRisks(weatherData, cropId, growthStage);
  const enableBedrock = process.env.ENABLE_BEDROCK === 'true';
  const modelId = process.env.BEDROCK_MODEL_ID || 'apac.amazon.nova-lite-v1:0';
  const region = process.env.AWS_REGION || 'ap-south-1';

  if (!enableBedrock) {
    return {
      ...buildRuleBasedAdvisory({ question, cropAssessment, locationLabel, language }),
      assessment: cropAssessment,
    };
  }

  try {
    const { BedrockRuntimeClient, ConverseCommand } = require('@aws-sdk/client-bedrock-runtime');
    const client = new BedrockRuntimeClient({ region });

    const contextPayload = {
      location: locationLabel,
      crop: language === 'hi' ? cropAssessment.crop.nameHi : cropAssessment.crop.nameEn,
      growthStage: language === 'hi' ? cropAssessment.stage.labelHi : cropAssessment.stage.labelEn,
      metrics: cropAssessment.metrics,
      detectedRisks: cropAssessment.indicators.map((i) => ({
        name: language === 'hi' ? i.nameHi : i.nameEn,
        level: i.level,
        observedValue: i.observedValue,
        trigger: language === 'hi' ? i.triggerHi : i.triggerEn,
      })),
      farmerQuestion: question,
    };

    const command = new ConverseCommand({
      modelId,
      system: [{ text: buildSystemPrompt(language) }],
      messages: [
        {
          role: 'user',
          content: [{ text: JSON.stringify(contextPayload) }],
        },
      ],
      inferenceConfig: {
        maxTokens: 700,
        temperature: 0.3,
      },
    });

    const response = await client.send(command);
    const textOutput = response?.output?.message?.content?.[0]?.text || '';
    const jsonMatch = textOutput.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Bedrock response did not contain JSON');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      mode: 'amazon-bedrock',
      modelId,
      language,
      weatherExplanation: parsed.weatherExplanation || '',
      potentialRisks: Array.isArray(parsed.potentialRisks) ? parsed.potentialRisks : [],
      precautionaryGuidance: Array.isArray(parsed.precautionaryGuidance) ? parsed.precautionaryGuidance : [],
      expertQuestions: Array.isArray(parsed.expertQuestions) ? parsed.expertQuestions : [],
      monitoringActivities: Array.isArray(parsed.monitoringActivities) ? parsed.monitoringActivities : [],
      disclaimer: language === 'hi' ? cropAssessment.references.disclaimerHi : cropAssessment.references.disclaimerEn,
      assessment: cropAssessment,
    };
  } catch (err) {
    // Graceful fallback when AWS credentials or Bedrock model access are unavailable
    const fallback = buildRuleBasedAdvisory({ question, cropAssessment, locationLabel, language });
    return {
      ...fallback,
      fallbackReason: err?.message || 'Bedrock unavailable in current environment',
      assessment: cropAssessment,
    };
  }
}

module.exports = {
  generateAssistantResponse,
  buildRuleBasedAdvisory,
};

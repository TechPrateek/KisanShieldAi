const { CROPS, assessCropRisks } = require('../risk-engine');

/**
 * Generates structured bilingual farming guidance using Amazon Bedrock when enabled
 * (ENABLE_BEDROCK=true) and falls back cleanly to a transparent, rule-based advisory
 * generator when Bedrock is disabled or unavailable.
 */

function extractQuestionSignals(question) {
  const q = String(question || '');
  const qLower = q.toLowerCase();

  const tempMatch = q.match(/(-?\d+(?:\.\d+)?)\s*(?:°\s*c|°|degree|deg|डिग्री)/i);
  const mentionedTemp = tempMatch ? Number(tempMatch[1]) : null;

  const intents = [];
  if (/\bfrost\b|\bfreeze\b|\bfreezing\b|\bcold\b|पाला|पाले|शीत|ठंड/i.test(qLower)) intents.push('frost');
  if (/\brain\b|\brainfall\b|\bwaterlog|\bflood\b|बारिश|वर्षा|जलभराव|बरसात/i.test(qLower)) intents.push('rain');
  // Match standalone Hindi 'लू' (heatwave) without false-matching inside 'आलू' (potato)
  if (/\bheat\b|\bheatwave\b|\bhot\b|\bloo\b|(^|[^\p{L}])लू([^\p{L}]|$)|गर्मी|तपन|हीट/iu.test(qLower)) intents.push('heat');
  if (/\bwind\b|\bwinds\b|\bgust\b|\blodging\b|\bstorm\b|हवा|हवाएँ|आंधी|तूफान|गिरने/i.test(qLower)) intents.push('wind');
  if (/\bdry\b|\bdrought\b|\birrigat|\bmoisture\b|सिंचाई|सूखा|नमी|पानी/i.test(qLower)) intents.push('water');
  if (/\bmonitor|\bcheck\b|\binspect|\bfield\b|निगरानी|जांच|जाँच|देखरेख/i.test(qLower)) intents.push('monitor');

  return {
    mentionedTemp: Number.isFinite(mentionedTemp) ? mentionedTemp : null,
    intents,
  };
}

function buildIntentGuidance(intent, cropName, stageName, hi) {
  switch (intent) {
    case 'frost':
      return {
        precautions: hi
          ? [
              `यदि खेत की मिट्टी सूखी हो, तो शाम के समय हल्की सिंचाई करें ताकि मिट्टी की नमी रात में गर्मी बनाए रखे (खेत में पानी खड़ा न होने दें)।`,
              `छोटे या कोमल ${cropName} के पौधों/नर्सरी को शाम को पुआल, सूखी घास या पॉलिथीन शीट से ढकें और सुबह धूप निकलने पर हटा दें।`,
              'ठंडी उत्तर-पश्चिमी हवा रोकने के लिए खेत के किनारे टाट या पुआल की अस्थायी आड़ लगाएँ, और पाले से ठीक पहले भारी नाइट्रोजन खाद या गहरी जुताई टालें।',
            ]
          : [
              `If topsoil is dry, apply light evening irrigation to help soil moisture buffer overnight heat (avoid standing water).`,
              `Cover tender ${cropName} shoots or nursery beds with straw, thatch, or polythene before nightfall and uncover after sunrise.`,
              'Place temporary windbreaks on the cold windward edge and avoid tillage or heavy nitrogen right before a frost night.',
            ],
        monitoring: hi
          ? [
              'सूर्योदय के बाद खेत के निचले हिस्सों और मेड़ों पर पत्तियों की जाँच करें कि कहीं पत्तियाँ काली, पानी भरी या मुरझाई तो नहीं हैं।',
              'सुबह खेत में मिट्टी की ऊपरी नमी और पाले के शुरुआती लक्षण देखें।',
            ]
          : [
              'Inspect low-lying plot pockets after sunrise for water-soaked, darkened, or wilted leaves.',
              'Check early-morning dew/frost accumulation and topsoil moisture.',
            ],
        expertQuestion: hi
          ? `${cropName} की ${stageName} अवस्था में पाले के खतरे के लिए शाम की हल्की सिंचाई या आवरण का सबसे सुरक्षित तरीका क्या रहेगा?`
          : `For ${cropName} at ${stageName}, what light irrigation or cover timing is safest if frost occurs tonight?`,
      };
    case 'rain':
      return {
        precautions: hi
          ? [
              'बारिश से पहले खेत की जल निकासी नालियों और मेड़ों की रुकावट साफ़ करें ताकि जड़ों में पानी न रुके।',
              'आने वाली वर्षा को देखते हुए सिंचाई तथा किसी भी उर्वरक या स्प्रे का छिड़काव फिलहाल टाल दें।',
              'यदि फसल कटाई के लिए तैयार हो, तो सुरक्षित सूखे समय में कटाई या उपज को ढककर रखने की योजना बनाएँ।',
            ]
          : [
              'Clear field drainage channels and bund outlets beforehand so excess water does not stagnate near roots.',
              'Postpone scheduled irrigation and any fertilizer or spray applications ahead of rain.',
              'If produce is ready for harvest, plan timely harvesting or covered dry storage.',
            ],
        monitoring: hi
          ? [
              'बारिश के बाद मेड़ों और निचली क्यारियों में जलभराव की स्थिति तुरंत जाँचें।',
              'अधिक नमी के बाद पत्तियों पर झुलसा या फफूंद के शुरुआती लक्षणों पर नज़र रखें।',
            ]
          : [
              'Check furrows and low-lying beds promptly after rainfall for standing water.',
              'Watch foliage for early blight or fungal spots following prolonged surface wetness.',
            ],
        expertQuestion: hi
          ? `अनुमानित वर्षा को देखते हुए ${cropName} में जल निकासी और स्प्रे/खाद के समय में क्या बदलाव करना चाहिए?`
          : `Given the rainfall outlook, how should drainage and input applications be timed for ${cropName}?`,
      };
    case 'heat':
      return {
        precautions: hi
          ? [
              'तेज़ धूप व दोपहर की गर्मी में खेत के कार्य टालें; सिंचाई सुबह जल्दी या शाम के समय करें।',
              'जड़ क्षेत्र को ठंडा रखने और नमी बचाने के लिए कतारों के बीच सूखे पुआल या फसल अवशेष की मल्चिंग करें।',
            ]
          : [
              'Avoid midday field operations; schedule irrigation during early morning or late evening.',
              'Use organic crop-residue mulch between rows to cool root zones and reduce evaporation.',
            ],
        monitoring: hi
          ? [
              'दोपहर के समय पत्तियों के मुड़ने, मुरझाने या फूल झड़ने के संकेतों की जाँच करें।',
              '5–10 सेमी गहराई पर जड़ क्षेत्र की नमी नियमित देखें।',
            ]
          : [
              'Watch for midday leaf rolling, wilting, or flower drop during peak afternoon hours.',
              'Check root-zone moisture at 5–10 cm depth more frequently during warm spells.',
            ],
        expertQuestion: hi
          ? `अधिक तापमान के दौरान ${cropName} (${stageName}) में फूल/दाने बचाने के लिए सिंचाई का अंतराल क्या रखें?`
          : `How should irrigation intervals be adjusted to protect ${cropName} (${stageName}) under high daytime temperatures?`,
      };
    case 'wind':
      return {
        precautions: hi
          ? [
              'तेज़ हवा से ठीक पहले भारी या बाढ़ सिंचाई न करें, क्योंकि गीली मिट्टी में जड़ों की पकड़ ढीली होकर फसल गिर सकती है।',
              'सहारा चाहने वाली फसलों (जैसे टमाटर या गन्ना) में बाँधने/प्रॉपिंग या खूँटियों को मजबूत करें।',
            ]
          : [
              'Avoid heavy flood irrigation right before strong winds, as wet soil loosens root anchorage and increases lodging.',
              'Reinforce stakes, trellises, or cane propping/tying for tall or vine crops.',
            ],
        monitoring: hi
          ? [
              'हवा थमने के बाद झुके हुए पौधों और टूटे सहारों की जाँच करें।',
              'कतारों के किनारों पर हवा से हुए नुकसान का निरीक्षण करें।',
            ]
          : [
              'Inspect exposed field edges after gusty winds for stem leaning or loosened stakes.',
              'Avoid spraying during windy hours to prevent drift.',
            ],
        expertQuestion: hi
          ? `तेज़ हवा की संभावना में ${cropName} को गिरने (लॉजिंग) से बचाने के लिए कौन-सा सहारा या सिंचाई क्रम अपनाएँ?`
          : `What staking, propping, or irrigation timing helps reduce lodging risk in ${cropName} during high winds?`,
      };
    case 'water':
      return {
        precautions: hi
          ? [
              'सिंचाई से पहले 5–10 सेमी गहराई पर मिट्टी हाथ से दबाकर नमी जांचें — मिट्टी भुरभुरी व सूखी होने पर ही सिंचाई करें।',
              'सुबह या शाम की हल्की सिंचाई और मल्चिंग से पानी की बचत व जड़ों की नमी बनी रहती है।',
            ]
          : [
              'Test soil moisture by hand at 5–10 cm depth before irrigating.',
              'Irrigate during cooler morning/evening hours and retain crop-residue mulch to conserve moisture.',
            ],
        monitoring: hi
          ? [
              'दोपहर बाद पौधों में मुरझाने या ऊपरी मिट्टी में दरारें पड़ने के लक्षण देखें।',
              'ड्रिप/नाली में समान पानी पहुँचने की जाँच करें।',
            ]
          : [
              'Check afternoon plant turgor and surface soil cracking.',
              'Verify uniform moisture distribution across furrows or beds.',
            ],
        expertQuestion: hi
          ? `${stageName} अवस्था में ${cropName} की सिंचाई का सबसे उपयुक्त अंतराल क्या होना चाहिए?`
          : `What irrigation frequency is best suited for ${cropName} during ${stageName}?`,
      };
    default:
      return {
        precautions: hi
          ? [
              `${cropName} की ${stageName} अवस्था में नियमित सुबह खेत निरीक्षण करें और मेड़ों व नालियों को साफ़ रखें।`,
              'किसी भी खाद या रासायनिक उपचार से पहले अपने स्थानीय कृषि विज्ञान केंद्र (KVK) से परामर्श लें।',
            ]
          : [
              `Conduct regular morning field walks for ${cropName} at ${stageName} and keep drainage channels clear.`,
              'Consult your nearest Krishi Vigyan Kendra (KVK) before applying any chemical inputs.',
            ],
        monitoring: hi
          ? [
              'पत्तियों के रंग, धब्बों, कीट या मुरझाने के शुरुआती लक्षणों के लिए खेत के चारों कोनों की जाँच करें।',
              '5–10 सेमी गहराई पर मिट्टी की नमी हाथ से जांचें।',
              'खेत की मेड़ों व जल निकासी नालियों में रुकावट देखें।',
            ]
          : [
              'Walk all four corners of the plot to spot early leaf discoloration, pests, or wilting.',
              'Check topsoil moisture by hand at 5–10 cm depth.',
              'Verify field bunds and drainage outlets remain clear.',
            ],
        expertQuestion: hi
          ? `${stageName} अवस्था में ${cropName} के लिए इस सप्ताह मुख्य किन लक्षणों की निगरानी करनी चाहिए?`
          : `Which field symptoms should be prioritized while monitoring ${cropName} at ${stageName} this week?`,
      };
  }
}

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

function uniqueList(items) {
  return [...new Set(items.filter(Boolean))];
}

function buildRuleBasedAdvisory({ question, cropAssessment, locationLabel, language }) {
  const hi = language === 'hi';
  const cropName = hi ? cropAssessment.crop.nameHi : cropAssessment.crop.nameEn;
  const stageName = hi ? cropAssessment.stage.labelHi : cropAssessment.stage.labelEn;
  const m = cropAssessment.metrics;
  const cropProfile = CROPS[cropAssessment.crop.id] || CROPS.wheat;

  const { mentionedTemp, intents } = extractQuestionSignals(question);

  const elevated = cropAssessment.indicators.filter((i) => i.level !== 'low');
  const frostInd = cropAssessment.indicators.find((i) => i.id === 'frost');
  const rainInd = cropAssessment.indicators.find((i) => i.id === 'heavyRainfall');
  const heatInd = cropAssessment.indicators.find((i) => i.id === 'heatStress');
  const windInd = cropAssessment.indicators.find((i) => i.id === 'strongWinds');
  const waterInd = cropAssessment.indicators.find((i) => i.id === 'waterStress');

  const intentMap = { frost: frostInd, rain: rainInd, heat: heatInd, wind: windInd, water: waterInd };
  const primaryIntent = intents[0] || (elevated[0]?.id === 'heavyRainfall' ? 'rain' : elevated[0]?.id === 'heatStress' ? 'heat' : elevated[0]?.id === 'strongWinds' ? 'wind' : elevated[0]?.id === 'waterStress' ? 'water' : elevated[0]?.id || 'monitor');
  const focusedInd = intentMap[primaryIntent];
  const focusSummary = focusedInd ? (hi ? focusedInd.triggerHi : focusedInd.triggerEn) : '';

  const frostScenario = mentionedTemp !== null && mentionedTemp <= cropProfile.thresholds.frost.moderate;
  const heatScenario = mentionedTemp !== null && mentionedTemp >= cropProfile.thresholds.heatStress.moderate;

  let scenarioNote = '';
  if (frostScenario) {
    const isCrit = mentionedTemp <= cropProfile.thresholds.frost.critical;
    scenarioNote = hi
      ? ` आपने प्रश्न में ${mentionedTemp}°C तापमान का उल्लेख किया है — ${cropName} के लिए यह ${isCrit ? 'गंभीर (Critical)' : 'संभावित'} पाला सीमा (≤ ${cropProfile.thresholds.frost.moderate}°C) के भीतर है, इसलिए यदि आपके खेत में इतना कम तापमान आए तो नीचे दिए गए पाला बचाव उपाय अपनाएँ।`
      : ` You mentioned ${mentionedTemp}°C in your question — for ${cropName}, this crosses the ${isCrit ? 'Critical' : 'Frost Watch'} band (≤ ${cropProfile.thresholds.frost.moderate}°C), so follow the frost precautions below if local field temperatures drop that low.`;
  } else if (heatScenario) {
    scenarioNote = hi
      ? ` आपने प्रश्न में ${mentionedTemp}°C तापमान का उल्लेख किया है — यह ${cropName} की ताप तनाव सीमा (≥ ${cropProfile.thresholds.heatStress.moderate}°C) से ऊपर है।`
      : ` You mentioned ${mentionedTemp}°C in your question — this exceeds ${cropName}'s heat stress threshold (≥ ${cropProfile.thresholds.heatStress.moderate}°C).`;
  }

  const weatherExplanation = hi
    ? `${locationLabel || 'आपके क्षेत्र'} में ${cropName} (${stageName}) के लिए लाइव पूर्वानुमान में न्यूनतम तापमान ${m.minTemp}°C और अधिकतम ${m.maxTemp}°C रहने की संभावना है। 24 घंटे में अनुमानित वर्षा ${m.rain24h} मिमी और हवा की गति ${m.maxWind} किमी/घंटा तक है।${focusSummary ? ' ' + focusSummary : ''}${scenarioNote}`
    : `For ${cropName} (${stageName}) near ${locationLabel || 'your location'}, the live forecast shows temperatures between ${m.minTemp}°C and ${m.maxTemp}°C, up to ${m.rain24h} mm rain over 24 hours, and peak winds near ${m.maxWind} km/h.${focusSummary ? ' ' + focusSummary : ''}${scenarioNote}`;

  const potentialRisks = [];
  if (frostScenario) {
    potentialRisks.push(
      hi
        ? `प्रश्न-आधारित परिदृश्य (${mentionedTemp}°C पाला जोखिम): ${cropName} (${stageName}) की पत्तियों और कोमल ऊतकों को पाले से नुकसान का उच्च/गंभीर खतरा हो सकता है।`
        : `Reported scenario (${mentionedTemp}°C Frost Risk): Tender ${cropName} (${stageName}) foliage faces elevated frost injury exposure.`,
    );
  }
  if (heatScenario) {
    potentialRisks.push(
      hi
        ? `प्रश्न-आधारित परिदृश्य (${mentionedTemp}°C ताप तनाव): ${cropName} (${stageName}) में फूल झड़ने या नमी की कमी का जोखिम बढ़ सकता है।`
        : `Reported scenario (${mentionedTemp}°C Heat Stress): ${cropName} (${stageName}) faces elevated thermal stress risk.`,
    );
  }
  if (elevated.length) {
    for (const ind of elevated) {
      potentialRisks.push(hi ? `${ind.nameHi} (${ind.labelHi}): ${ind.triggerHi}` : `${ind.nameEn} (${ind.labelEn}): ${ind.triggerEn}`);
    }
  } else if (focusedInd) {
    potentialRisks.push(
      hi
        ? `लाइव पूर्वानुमान में ${focusedInd.nameHi} अभी '${focusedInd.labelHi}' (${focusedInd.observedValue}) स्तर पर है: ${focusedInd.triggerHi}`
        : `In the live forecast, ${focusedInd.nameEn} is currently ${focusedInd.labelEn} (${focusedInd.observedValue}): ${focusedInd.triggerEn}`,
    );
  } else {
    potentialRisks.push(
      hi
        ? `लाइव मौसम डेटा के आधार पर ${cropName} के लिए सभी पाँच मुख्य मौसमी जोखिम 'कम' श्रेणी में हैं। फिर भी स्थानीय खेत की नमी व अवस्था पर नज़र रखें।`
        : `Based on live weather data, all five tracked indicators are currently Low for ${cropName}. Continue routine field checks.`,
    );
  }

  const effectiveIntents = uniqueList([
    ...intents,
    ...(frostScenario ? ['frost'] : []),
    ...(heatScenario ? ['heat'] : []),
  ]);
  const activeIntent = effectiveIntents[0] || primaryIntent;
  const intentDetails = buildIntentGuidance(activeIntent, cropName, stageName, hi);

  const precautionaryGuidance = uniqueList([
    ...intentDetails.precautions,
    ...elevated.map((ind) => (hi ? ind.guidanceHi : ind.guidanceEn)),
    ...(effectiveIntents.length === 0 && elevated.length === 0
      ? [
          hi
            ? 'किसी भी रासायनिक छिड़काव से पहले अपने स्थानीय कृषि विज्ञान केंद्र (KVK) से अनुशंसा अवश्य लें।'
            : 'Consult your nearest Krishi Vigyan Kendra (KVK) or agriculture officer before applying any crop inputs.',
        ]
      : []),
  ]);

  const expertQuestions = uniqueList([
    intentDetails.expertQuestion,
    hi ? cropAssessment.references.expertQuestionHi : cropAssessment.references.expertQuestionEn,
    hi
      ? `क्या ${locationLabel || 'मेरे क्षेत्र'} के लिए IMD की ओर से कोई ताज़ा जिला-स्तरीय कृषि मौसम सलाह (Agromet) जारी हुई है?`
      : `Is there any updated district-level IMD Agromet advisory for ${locationLabel || 'my area'} this week?`,
  ]);

  const monitoringActivities = uniqueList(intentDetails.monitoring);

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

const { CROPS, GROWTH_STAGES } = require('./crops');

const LEVEL_ORDER = ['low', 'moderate', 'high', 'critical'];

const LEVEL_META = {
  low: {
    level: 'low',
    score: 1,
    color: 'green',
    labelEn: 'Low',
    labelHi: 'कम',
  },
  moderate: {
    level: 'moderate',
    score: 2,
    color: 'yellow',
    labelEn: 'Moderate',
    labelHi: 'मध्यम',
  },
  high: {
    level: 'high',
    score: 3,
    color: 'orange',
    labelEn: 'High',
    labelHi: 'अधिक',
  },
  critical: {
    level: 'critical',
    score: 4,
    color: 'red',
    labelEn: 'Critical',
    labelHi: 'गंभीर',
  },
};

function maxLevel(a, b) {
  return LEVEL_ORDER.indexOf(a) >= LEVEL_ORDER.indexOf(b) ? a : b;
}

function elevateLevel(level, factor) {
  const idx = LEVEL_ORDER.indexOf(level);
  if (idx === 0 && factor >= 1.25) return level; // Don't invent risk from zero exposure
  if (factor >= 1.25 && idx > 0 && idx < 3) return LEVEL_ORDER[idx + 1];
  if (factor <= 0.7 && idx > 1) return LEVEL_ORDER[idx - 1];
  return level;
}

class RiskValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RiskValidationError';
  }
}

function round1(n) {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? 0 : r;
}

function requireFiniteInRange(obj, key, min, max, optionalDefault = undefined) {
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

function safeMax(arr, fallback = 0) {
  const nums = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  return nums.length ? Math.max(...nums) : fallback;
}

function safeMin(arr, fallback = 0) {
  const nums = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  return nums.length ? Math.min(...nums) : fallback;
}

function safeSum(arr) {
  return arr.reduce((acc, v) => acc + (typeof v === 'number' && Number.isFinite(v) ? v : 0), 0);
}

function safeAvg(arr, fallback = null) {
  const nums = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!nums.length) return fallback;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function formatHourIST(iso) {
  if (!iso || typeof iso !== 'string') return 'upcoming hours';
  return iso.replace('T', ' ').slice(0, 16) + ' IST';
}

/**
 * Assess 5 weather risk indicators for a given crop, growth stage, and weather forecast payload.
 * Throws RiskValidationError when temperature data is missing or invalid (never classifies missing data as safe).
 */
function assessCropRisks(weatherData, cropId = 'wheat', stageId = 'vegetative') {
  if (!weatherData || typeof weatherData !== 'object') {
    throw new RiskValidationError('Missing weather forecast data; cannot assess crop risk');
  }
  const crop = CROPS[cropId] || CROPS.wheat;
  const stage = GROWTH_STAGES[stageId] || GROWTH_STAGES.vegetative;
  const sens = crop.stageSensitivity[stage.id] || crop.stageSensitivity.vegetative;
  const th = crop.thresholds;

  const hourly = weatherData.hourly && typeof weatherData.hourly === 'object' ? weatherData.hourly : {};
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

  // Look at next 24h (or available hourly slice) for acute triggers, and 7-day daily for broader outlook
  const temps24 = temps.slice(0, 24);
  const winds24 = winds.slice(0, 24);
  const gusts24 = gusts.slice(0, 24);
  const precip24 = precipHourly.slice(0, 24);

  const validHourlyTemps = (temps24.length ? temps24 : temps).filter((v) => typeof v === 'number' && Number.isFinite(v));
  const validDailyMin = dailyMinTemps.filter((v) => typeof v === 'number' && Number.isFinite(v));
  const validDailyMax = dailyMaxTemps.slice(0, 3).filter((v) => typeof v === 'number' && Number.isFinite(v));

  if (!validHourlyTemps.length && !validDailyMin.length && !validDailyMax.length) {
    throw new RiskValidationError('Missing or invalid weather temperature data; cannot assess crop risk');
  }

  // 1. FROST RISK
  const minHourlyTemp = validHourlyTemps.length
    ? Math.min(...validHourlyTemps)
    : (validDailyMin.length ? Math.min(...validDailyMin) : Math.min(...validDailyMax));
  const minDailyTemp = validDailyMin.length ? Math.min(...validDailyMin) : minHourlyTemp;
  const effectiveMinTemp = round1(Math.min(minHourlyTemp, minDailyTemp));
  if (effectiveMinTemp < -90 || effectiveMinTemp > 70) {
    throw new RiskValidationError('Weather minimum temperature is outside physically valid range (-90..70 °C)');
  }
  const minTempIdx = temps.indexOf(minHourlyTemp);
  const minTempTime = minTempIdx >= 0 ? formatHourIST(times[minTempIdx]) : (dailyTimes[0] || 'upcoming night');

  let baseFrost = 'low';
  if (effectiveMinTemp <= th.frost.critical) baseFrost = 'critical';
  else if (effectiveMinTemp <= th.frost.high) baseFrost = 'high';
  else if (effectiveMinTemp <= th.frost.moderate) baseFrost = 'moderate';
  const frostLevel = elevateLevel(baseFrost, sens.frost);

  // 2. HEAT STRESS RISK
  const maxHourlyTemp = validHourlyTemps.length
    ? Math.max(...validHourlyTemps)
    : (validDailyMax.length ? Math.max(...validDailyMax) : Math.max(...validDailyMin));
  const maxDailyTemp = validDailyMax.length ? Math.max(...validDailyMax) : maxHourlyTemp;
  const effectiveMaxTemp = round1(Math.max(maxHourlyTemp, maxDailyTemp));
  if (effectiveMaxTemp < -90 || effectiveMaxTemp > 70) {
    throw new RiskValidationError('Weather maximum temperature is outside physically valid range (-90..70 °C)');
  }
  const maxTempIdx = temps.indexOf(maxHourlyTemp);
  const maxTempTime = maxTempIdx >= 0 ? formatHourIST(times[maxTempIdx]) : (dailyTimes[0] || 'afternoon');

  let baseHeat = 'low';
  if (effectiveMaxTemp >= th.heatStress.critical) baseHeat = 'critical';
  else if (effectiveMaxTemp >= th.heatStress.high) baseHeat = 'high';
  else if (effectiveMaxTemp >= th.heatStress.moderate) baseHeat = 'moderate';
  const heatLevel = elevateLevel(baseHeat, sens.heatStress);

  // 3. HEAVY RAINFALL RISK
  const rain24h = round1(Math.max(safeSum(precip24), safeMax(dailyRainSum.slice(0, 2), 0)));
  const peakHourlyRain = round1(safeMax(precip24, 0));
  const maxRainDayVal = safeMax(dailyRainSum, rain24h);
  const maxRainDayIdx = dailyRainSum.indexOf(maxRainDayVal);
  const rainPeakLabel = maxRainDayIdx >= 0 && dailyTimes[maxRainDayIdx] ? dailyTimes[maxRainDayIdx] : 'next 24–48h';

  let baseRain = 'low';
  if (rain24h >= th.heavyRainfall24h.critical || peakHourlyRain >= 20) baseRain = 'critical';
  else if (rain24h >= th.heavyRainfall24h.high || peakHourlyRain >= 12) baseRain = 'high';
  else if (rain24h >= th.heavyRainfall24h.moderate || peakHourlyRain >= 6) baseRain = 'moderate';
  const rainLevel = elevateLevel(baseRain, sens.heavyRainfall);

  // 4. STRONG WINDS RISK
  const maxWind = round1(Math.max(safeMax(winds24, 0), safeMax(dailyWindMax.slice(0, 2), 0)));
  const maxGust = round1(safeMax(gusts24, maxWind));
  const effectiveWind = round1(Math.max(maxWind, maxGust * 0.85));
  const windIdx = winds.indexOf(safeMax(winds24, 0));
  const windTime = windIdx >= 0 ? formatHourIST(times[windIdx]) : 'forecast window';

  let baseWind = 'low';
  if (effectiveWind >= th.strongWindKmh.critical) baseWind = 'critical';
  else if (effectiveWind >= th.strongWindKmh.high) baseWind = 'high';
  else if (effectiveWind >= th.strongWindKmh.moderate) baseWind = 'moderate';
  const windLevel = elevateLevel(baseWind, sens.strongWinds);

  // 5. POTENTIAL WATER STRESS RISK
  const total7DayRain = round1(safeSum(dailyRainSum.length ? dailyRainSum : precipHourly));
  const avgHumidityRaw = safeAvg(humidity.slice(0, 24), null);
  const avgHumidity = avgHumidityRaw !== null ? Math.round(avgHumidityRaw) : null;
  const avgSoilMoisture = safeAvg(soilMoisture.slice(0, 24), null);
  const dryDaysCount = dailyRainSum.length
    ? dailyRainSum.filter((r) => (r ?? 0) < 1).length
    : (total7DayRain < 1 ? 3 : 0);

  let baseWater = 'low';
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

  const indicators = [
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
          : `Minimum forecast temperature drops to ${effectiveMinTemp.toFixed(1)}°C around ${minTempTime}, crossing the ${crop.nameEn} frost band (stage sensitivity ×${sens.frost.toFixed(2)}).`,
      triggerHi:
        frostLevel === 'low'
          ? `न्यूनतम अनुमानित तापमान (${effectiveMinTemp.toFixed(1)}°C, लगभग ${minTempTime}) ${crop.nameHi} की ${th.frost.moderate}°C सतर्कता सीमा से ऊपर है।`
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
          : `पूर्वानुमान में ${rain24h.toFixed(1)} मिमी वर्षा (${rainPeakLabel} के आसपास ${peakHourlyRain.toFixed(1)} मिमी/घंटा तक) दर्शाई गई है, जिससे जलभराव की चेतावनी बनती है।`,
      guidanceEn:
        rainLevel === 'low'
          ? 'Routine field drainage upkeep is sufficient.'
          : 'Clear field drainage bunds and channels beforehand, postpone irrigation and fertilizer/spray applications, and harvest mature produce early if safe.',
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
          : `${windTime} के आसपास ${maxWind.toFixed(0)} किमी/घंटा (झोंके ${maxGust.toFixed(0)} किमी/घंटा) हवा ${stage.labelHi} में फसल झुकने/गिरने का जोखिम बढ़ाती है।`,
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

  let overallLevel = 'low';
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

/**
 * Compare risk levels across multiple selected crops for the same forecast.
 */
function compareCropRisks(weatherData, cropIds = Object.keys(CROPS), stageId = 'vegetative') {
  const validCrops = cropIds.filter((id) => Boolean(CROPS[id]));
  const list = validCrops.length ? validCrops : Object.keys(CROPS);
  return list.map((cropId) => assessCropRisks(weatherData, cropId, stageId));
}

/**
 * Build synthetic weather payload for the hypothetical Weather Risk Simulator.
 */
function simulateWeatherAssessment(params) {
  if (!params || typeof params !== 'object') {
    throw new RiskValidationError('Simulation parameters must be an object');
  }
  const minTemp = requireFiniteInRange(params, 'minTemp', -60, 65);
  const maxTemp = requireFiniteInRange(params, 'maxTemp', -60, 65);
  if (minTemp > maxTemp) {
    throw new RiskValidationError('minTemp cannot be greater than maxTemp');
  }
  const rain24h = requireFiniteInRange(params, 'rain24h', 0, 2000);
  const windKmh = requireFiniteInRange(params, 'windKmh', 0, 400);
  const humidity = requireFiniteInRange(params, 'humidity', 0, 100, 55);
  const dryDays = requireFiniteInRange(params, 'dryDays', 0, 365, 3);
  const cropId = params.cropId || 'wheat';
  const stageId = params.stageId || 'vegetative';

  const now = new Date();
  const istBaseDate = new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const times = Array.from({ length: 24 }, (_, i) => `${istBaseDate}T${String(i).padStart(2, '0')}:00`);
  const temps = times.map((_, i) => {
    // Realistic IST diurnal curve: minTemp at 05:00 IST, maxTemp at 14:00 IST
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
  // Keep Day 1 at 0 so synthetic future days never leak into 24h rainfall max
  const dailyRain = Array.from({ length: 7 }, (_, d) => {
    if (d === 0) return rain24h;
    if (d === 1) return 0;
    return d <= clampedDry ? 0 : 1.2;
  });

  const syntheticWeather = {
    hourly: {
      time: times,
      temperature_2m: temps,
      relative_humidity_2m: Array(24).fill(humidity),
      precipitation: precip,
      wind_speed_10m: Array(24).fill(windKmh),
      wind_gusts_10m: Array(24).fill(windKmh),
    },
    daily: {
      time: Array.from({ length: 7 }, (_, d) => {
        const dt = new Date(now.getTime() + d * 86400_000);
        return dt.toISOString().slice(0, 10);
      }),
      temperature_2m_min: Array(7).fill(minTemp),
      temperature_2m_max: Array(7).fill(maxTemp),
      precipitation_sum: dailyRain,
      wind_speed_10m_max: Array(7).fill(windKmh),
    },
  };

  return {
    hypothetical: true,
    inputs: { minTemp, maxTemp, rain24h, windKmh, humidity, dryDays },
    assessment: assessCropRisks(syntheticWeather, cropId, stageId),
  };
}

module.exports = {
  CROPS,
  GROWTH_STAGES,
  LEVEL_META,
  RiskValidationError,
  assessCropRisks,
  compareCropRisks,
  simulateWeatherAssessment,
};

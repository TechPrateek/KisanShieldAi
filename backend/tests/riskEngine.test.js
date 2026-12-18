const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  CROPS,
  GROWTH_STAGES,
  assessCropRisks,
  compareCropRisks,
  simulateWeatherAssessment,
} = require('../risk-engine');

function makeWeather({ minTemp = 15, maxTemp = 26, rain24h = 0, wind = 10, humidity = 55, soilMoisture = 0.25 } = {}) {
  const times = Array.from({ length: 24 }, (_, i) => `2026-12-19T${String(i).padStart(2, '0')}:00`);
  const temps = times.map((_, i) => (i === 5 ? minTemp : i === 14 ? maxTemp : (minTemp + maxTemp) / 2));
  const precip = times.map((_, i) => (i === 10 ? rain24h : 0));
  return {
    hourly: {
      time: times,
      temperature_2m: temps,
      relative_humidity_2m: Array(24).fill(humidity),
      precipitation: precip,
      wind_speed_10m: Array(24).fill(wind),
      wind_gusts_10m: Array(24).fill(Math.round(wind * 1.2)),
      soil_moisture_0_to_1cm: Array(24).fill(soilMoisture),
    },
    daily: {
      time: ['2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25'],
      temperature_2m_min: Array(7).fill(minTemp),
      temperature_2m_max: Array(7).fill(maxTemp),
      precipitation_sum: [rain24h, 0, 0, 0, 0, 0, 0],
      wind_speed_10m_max: Array(7).fill(wind),
    },
  };
}

describe('Smart Crop Risk Engine', () => {
  it('supports all 8 required crops and 5 growth stages', () => {
    const expectedCrops = ['wheat', 'rice', 'potato', 'mustard', 'sugarcane', 'tomato', 'maize', 'onion'];
    for (const id of expectedCrops) {
      assert.ok(CROPS[id], `Missing crop ${id}`);
    }
    assert.equal(Object.keys(GROWTH_STAGES).length, 5);
  });

  it('triggers critical frost risk at <= 0°C for potato', () => {
    const res = assessCropRisks(makeWeather({ minTemp: -0.5, maxTemp: 12 }), 'potato', 'flowering');
    const frost = res.indicators.find((i) => i.id === 'frost');
    assert.equal(frost.level, 'critical');
    assert.equal(frost.color, 'red');
    assert.match(frost.triggerEn, /-0\.5°C/);
  });

  it('triggers heat stress for wheat during grain filling above 35°C', () => {
    const res = assessCropRisks(makeWeather({ minTemp: 18, maxTemp: 36 }), 'wheat', 'grain_filling');
    const heat = res.indicators.find((i) => i.id === 'heatStress');
    assert.ok(['high', 'critical'].includes(heat.level));
  });

  it('triggers heavy rainfall and strong winds when thresholds exceeded', () => {
    const res = assessCropRisks(makeWeather({ rain24h: 70, wind: 52 }), 'mustard', 'maturity');
    const rain = res.indicators.find((i) => i.id === 'heavyRainfall');
    const wind = res.indicators.find((i) => i.id === 'strongWinds');
    assert.equal(rain.level, 'critical');
    assert.equal(wind.level, 'critical');
  });

  it('triggers water stress when dry + hot + low humidity + low soil moisture', () => {
    const res = assessCropRisks(
      makeWeather({ minTemp: 24, maxTemp: 36, rain24h: 0, humidity: 28, soilMoisture: 0.07 }),
      'tomato',
      'flowering',
    );
    const water = res.indicators.find((i) => i.id === 'waterStress');
    assert.equal(water.level, 'critical');
  });

  it('compares multiple crops and returns hypothetical simulation output', () => {
    const cmp = compareCropRisks(makeWeather({ minTemp: 2, maxTemp: 16 }), ['wheat', 'tomato', 'potato'], 'flowering');
    assert.equal(cmp.length, 3);
    const sim = simulateWeatherAssessment({ minTemp: 1, maxTemp: 15, rain24h: 0, windKmh: 10, cropId: 'potato', stageId: 'vegetative' });
    assert.equal(sim.hypothetical, true);
    assert.ok(['high', 'critical'].includes(sim.assessment.indicators.find((i) => i.id === 'frost').level));
  });

  it('passes all 12 QA simulator test cases (TC01-TC12) with exact rain, diurnal IST times, and stage sensitivity', () => {
    const cases = [
      ['TC01', 'wheat', 'vegetative', 12, 24, 0, 10, 65, 0, { frost: 'low', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'low' }],
      ['TC02', 'potato', 'vegetative', -2, 16, 0, 5, 75, 3, { frost: 'critical', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'critical' }],
      ['TC03', 'mustard', 'flowering', 1, 20, 0, 8, 70, 3, { frost: 'critical', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'critical' }],
      ['TC04', 'tomato', 'flowering', 24, 42, 0, 10, 55, 0, { frost: 'low', heatStress: 'critical', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'critical' }],
      ['TC05', 'potato', 'grain_filling', 12, 24, 80, 10, 90, 0, { frost: 'low', heatStress: 'low', heavyRainfall: 'critical', strongWinds: 'low', waterStress: 'low', overall: 'critical' }],
      ['TC06', 'sugarcane', 'maturity', 18, 30, 0, 60, 65, 0, { frost: 'low', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'critical', waterStress: 'low', overall: 'critical' }],
      ['TC07', 'maize', 'flowering', 20, 36, 0, 10, 25, 7, { frost: 'low', heatStress: 'high', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'critical', overall: 'critical' }],
      ['TC08', 'wheat', 'vegetative', 3, 22, 0, 10, 65, 0, { frost: 'moderate', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'moderate' }],
      ['TC09', 'wheat', 'vegetative', 12, 24, 25, 10, 80, 0, { frost: 'low', heatStress: 'low', heavyRainfall: 'moderate', strongWinds: 'low', waterStress: 'low', overall: 'moderate' }],
      ['TC10', 'tomato', 'flowering', 0, 40, 100, 60, 85, 0, { frost: 'critical', heatStress: 'critical', heavyRainfall: 'critical', strongWinds: 'critical', waterStress: 'low', overall: 'critical' }],
      ['TC11', 'wheat', 'vegetative', 1, 22, 0, 10, 65, 0, { frost: 'high', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'high' }],
      ['TC12', 'wheat', 'flowering', 1, 22, 0, 10, 65, 0, { frost: 'critical', heatStress: 'low', heavyRainfall: 'low', strongWinds: 'low', waterStress: 'low', overall: 'critical' }],
    ];

    for (const [tc, cropId, stageId, minTemp, maxTemp, rain24h, windKmh, humidity, dryDays, exp] of cases) {
      const { assessment } = simulateWeatherAssessment({ minTemp, maxTemp, rain24h, windKmh, humidity, dryDays, cropId, stageId });
      assert.equal(assessment.overall.level, exp.overall, `${tc} overall mismatch`);
      assert.equal(assessment.metrics.rain24h, rain24h, `${tc} rain24h should match input`);
      assert.equal(assessment.metrics.maxGust, windKmh, `${tc} wind should not inflate near boundary`);
      for (const ind of assessment.indicators) {
        assert.equal(ind.level, exp[ind.id], `${tc} ${ind.id} mismatch`);
        assert.ok(ind.guidanceEn.length > 10, `${tc} missing recommendation`);
      }
      const frostTrigger = assessment.indicators.find((i) => i.id === 'frost').triggerEn;
      const heatTrigger = assessment.indicators.find((i) => i.id === 'heatStress').triggerEn;
      assert.match(frostTrigger, /05:00 IST/, `${tc} min temp should occur at 05:00 IST`);
      assert.match(heatTrigger, /14:00 IST/, `${tc} max temp should occur at 14:00 IST`);
    }
  });

  it('passes boundary value tests TC13-TC19 and floating-point precision alignment', () => {
    const { RiskValidationError } = require('../risk-engine');
    const boundaryCases = [
      ['TC13', 3.1, 'low'],
      ['TC14', 3.0, 'moderate'],
      ['TC15', 1.6, 'moderate'],
      ['TC16', 1.5, 'high'],
      ['TC17', 0.1, 'high'],
      ['TC18', 0.0, 'critical'],
      ['TC19', -5.0, 'critical'],
      ['FP_3', 3.0000000000000004, 'moderate'],
      ['FP_1.5', 1.5000000000000002, 'high'],
      ['FP_0', 1e-16, 'critical'],
    ];

    for (const [label, temp, expected] of boundaryCases) {
      const sim = simulateWeatherAssessment({
        minTemp: temp,
        maxTemp: 22,
        rain24h: 0,
        windKmh: 10,
        humidity: 65,
        dryDays: 0,
        cropId: 'wheat',
        stageId: 'vegetative',
      }).assessment;
      const frost = sim.indicators.find((i) => i.id === 'frost');
      assert.equal(frost.level, expected, `${label} simulator frost mismatch`);

      const direct = assessCropRisks(
        { hourly: { time: ['2026-12-19T05:00'], temperature_2m: [temp] }, daily: {} },
        'wheat',
        'vegetative',
      ).indicators.find((i) => i.id === 'frost');
      assert.equal(direct.level, expected, `${label} direct frost mismatch`);
    }

    // Never classify missing weather data as safe
    for (const badWeather of [null, undefined, {}, { hourly: {} }, { hourly: { temperature_2m: [] } }, { hourly: { temperature_2m: [null, NaN] } }]) {
      assert.throws(() => assessCropRisks(badWeather, 'wheat', 'vegetative'), RiskValidationError);
    }

    // Reject invalid / adversarial simulator inputs
    const invalidInputs = [
      { minTemp: 30, maxTemp: 15, rain24h: 0, windKmh: 10, humidity: 65 },
      { minTemp: 12, maxTemp: 24, rain24h: -10, windKmh: 10, humidity: 65 },
      { minTemp: 12, maxTemp: 24, rain24h: 0, windKmh: 10, humidity: 150 },
      { minTemp: 12, maxTemp: 24, rain24h: 0, windKmh: -20, humidity: 65 },
      { minTemp: null, maxTemp: 24, rain24h: 0, windKmh: 10, humidity: 65 },
      { minTemp: undefined, maxTemp: 24, rain24h: 0, windKmh: 10, humidity: 65 },
      { minTemp: NaN, maxTemp: 24, rain24h: 0, windKmh: 10, humidity: 65 },
      { minTemp: -1e12, maxTemp: 1e12, rain24h: 1e12, windKmh: 1e12, humidity: 50 },
    ];
    for (const args of invalidInputs) {
      assert.throws(() => simulateWeatherAssessment(args), RiskValidationError);
    }
  });
});

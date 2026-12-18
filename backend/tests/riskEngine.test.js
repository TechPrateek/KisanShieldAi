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
});

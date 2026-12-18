const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const weatherFn = require('../functions/weather');
const riskFn = require('../functions/risk');
const assistantFn = require('../functions/assistant');
const farmsFn = require('../functions/farms');
const alertsFn = require('../functions/alerts');

const localDataDir = path.join(__dirname, '..', '.local-data');

describe('Lambda Handlers & Validation', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    if (fs.existsSync(localDataDir)) {
      fs.rmSync(localDataDir, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('validates coordinates in weather handler and formats Open-Meteo response', async () => {
    const bad = await weatherFn.handler({ httpMethod: 'GET', path: '/api/weather', queryStringParameters: { latitude: '999', longitude: '77' } });
    assert.equal(bad.statusCode, 400);

    global.fetch = async (url) => {
      if (url.includes('geocoding-api')) {
        return {
          ok: true,
          json: async () => ({
            results: [{ id: 1, country_code: 'IN', name: 'Meerut', admin2: 'Meerut', admin1: 'Uttar Pradesh', latitude: 28.98, longitude: 77.7 }],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          latitude: 28.47,
          longitude: 77.5,
          timezone: 'Asia/Kolkata',
          current: { temperature_2m: 12, relative_humidity_2m: 60, apparent_temperature: 11, weather_code: 1, wind_speed_10m: 8, precipitation: 0 },
          hourly: {
            time: Array(24).fill('2026-12-19T05:00'),
            temperature_2m: Array(24).fill(2),
            relative_humidity_2m: Array(24).fill(65),
            precipitation_probability: Array(24).fill(10),
            precipitation: Array(24).fill(0),
            weather_code: Array(24).fill(1),
            wind_speed_10m: Array(24).fill(8),
            wind_gusts_10m: Array(24).fill(12),
          },
          daily: {
            time: ['2026-12-19'],
            temperature_2m_max: [18],
            temperature_2m_min: [2],
            sunrise: ['2026-12-19T07:08'],
            sunset: ['2026-12-19T17:26'],
            precipitation_sum: [0],
            precipitation_probability_max: [10],
            wind_speed_10m_max: [12],
          },
        }),
      };
    };

    const geoRes = await weatherFn.handler({ httpMethod: 'GET', path: '/api/geocode', queryStringParameters: { q: 'Meerut' } });
    assert.equal(geoRes.statusCode, 200);
    const geoBody = JSON.parse(geoRes.body);
    assert.equal(geoBody.results[0].name, 'Meerut');

    const wRes = await weatherFn.handler({ httpMethod: 'GET', path: '/api/weather', queryStringParameters: { latitude: '28.47', longitude: '77.5' } });
    assert.equal(wRes.statusCode, 200);
    const wBody = JSON.parse(wRes.body);
    assert.equal(wBody.source, 'live');
    assert.equal(wBody.current.soilMoisture, null);
  });

  it('assesses risk and handles rule-based fallback assistant in English and Hindi', async () => {
    const sampleWeather = {
      hourly: {
        time: Array(24).fill('2026-12-19T04:00'),
        temperature_2m: Array(24).fill(1.5),
        relative_humidity_2m: Array(24).fill(70),
        precipitation: Array(24).fill(0),
        wind_speed_10m: Array(24).fill(10),
        wind_gusts_10m: Array(24).fill(14),
      },
      daily: {
        time: ['2026-12-19'],
        temperature_2m_min: [1.5],
        temperature_2m_max: [16],
        precipitation_sum: [0],
        wind_speed_10m_max: [10],
      },
    };

    const rRes = await riskFn.handler({
      httpMethod: 'POST',
      path: '/api/risk/assess',
      body: JSON.stringify({ cropId: 'potato', growthStage: 'flowering', weatherData: sampleWeather }),
    });
    assert.equal(rRes.statusCode, 200);
    const rBody = JSON.parse(rRes.body);
    assert.ok(rBody.assessment.indicators.length === 5);

    const aRes = await assistantFn.handler({
      httpMethod: 'POST',
      path: '/api/assistant',
      body: JSON.stringify({
        question: 'मेरी आलू की फसल को पाले का खतरा है क्या?',
        cropId: 'potato',
        growthStage: 'flowering',
        locationLabel: 'Greater Noida, UP',
        language: 'hi',
        weatherData: sampleWeather,
      }),
    });
    assert.equal(aRes.statusCode, 200);
    const aBody = JSON.parse(aRes.body);
    assert.equal(aBody.mode, 'rule-based-fallback');
    assert.equal(aBody.language, 'hi');
    assert.ok(aBody.expertQuestions.length > 0);

    // Reject invalid simulator and missing weather payloads with HTTP 400
    const badSim = await riskFn.handler({
      httpMethod: 'POST',
      path: '/api/risk/simulate',
      body: JSON.stringify({ minTemp: 'abc', rain24h: -50, humidity: 200 }),
    });
    assert.equal(badSim.statusCode, 400);

    const missingWeather = await riskFn.handler({
      httpMethod: 'POST',
      path: '/api/risk/assess',
      body: JSON.stringify({ cropId: 'wheat', growthStage: 'vegetative', weatherData: { hourly: { temperature_2m: [] } } }),
    });
    assert.equal(missingWeather.statusCode, 400);
  });

  it('gives distinct intent-specific answers for different questions and handles -2C potato frost without आलू/लू regex clash', async () => {
    const calmWeather = {
      hourly: {
        time: Array(24).fill('2026-12-18T14:00'),
        temperature_2m: [9, 10, 12, 16, 22, 15, 11, 9],
        relative_humidity_2m: Array(24).fill(60),
        precipitation: Array(24).fill(0),
        wind_speed_10m: Array(24).fill(10),
        wind_gusts_10m: Array(24).fill(12),
      },
      daily: {
        time: ['2026-12-18'],
        temperature_2m_min: [8.6],
        temperature_2m_max: [22.1],
        precipitation_sum: [0],
        wind_speed_10m_max: [10.8],
      },
    };

    const frostRes = await assistantFn.handler({
      httpMethod: 'POST',
      path: '/api/assistant',
      body: JSON.stringify({
        question: 'मेरी आलू की फसल आगरा में है। आज रात तापमान -2°C होने की संभावना है। पाले से फसल को बचाने के लिए मुझे क्या करना चाहिए?',
        cropId: 'potato',
        growthStage: 'flowering',
        locationLabel: 'Agra, Uttar Pradesh',
        language: 'hi',
        weatherData: calmWeather,
      }),
    });
    assert.equal(frostRes.statusCode, 200);
    const frostBody = JSON.parse(frostRes.body);
    assert.match(frostBody.weatherExplanation, /-2°C/);
    assert.doesNotMatch(frostBody.weatherExplanation, /29°C/);
    assert.ok(frostBody.precautionaryGuidance.some((g) => /हल्की सिंचाई|पुआल|पॉलिथीन/.test(g)));

    const rainRes = await assistantFn.handler({
      httpMethod: 'POST',
      path: '/api/assistant',
      body: JSON.stringify({
        question: 'Is heavy rainfall expected tomorrow?',
        cropId: 'wheat',
        growthStage: 'vegetative',
        locationLabel: 'Agra, Uttar Pradesh',
        language: 'en',
        weatherData: calmWeather,
      }),
    });
    const monitorRes = await assistantFn.handler({
      httpMethod: 'POST',
      path: '/api/assistant',
      body: JSON.stringify({
        question: 'What should I monitor in my wheat field?',
        cropId: 'wheat',
        growthStage: 'vegetative',
        locationLabel: 'Agra, Uttar Pradesh',
        language: 'en',
        weatherData: calmWeather,
      }),
    });
    const rainBody = JSON.parse(rainRes.body);
    const monitorBody = JSON.parse(monitorRes.body);

    assert.notDeepEqual(rainBody.precautionaryGuidance, monitorBody.precautionaryGuidance);
    assert.notDeepEqual(rainBody.monitoringActivities, monitorBody.monitoringActivities);
    assert.notEqual(rainBody.expertQuestions[0], monitorBody.expertQuestions[0]);
    assert.match(rainBody.precautionaryGuidance.join(' '), /drainage/i);
    assert.match(monitorBody.monitoringActivities.join(' '), /corners|topsoil/i);
  });

  it('isolates farm CRUD records per userId and enforces SNS consent', async () => {
    const userA = { 'x-user-id': 'farmer_alpha_1' };
    const userB = { 'x-user-id': 'farmer_beta_2' };

    const createRes = await farmsFn.handler({
      httpMethod: 'POST',
      path: '/api/farms',
      headers: userA,
      body: JSON.stringify({
        name: 'East Plot',
        locationName: 'Greater Noida, UP',
        latitude: 28.4744,
        longitude: 77.504,
        cropId: 'wheat',
        growthStage: 'flowering',
        sowingDate: '2026-11-15',
        sizeValue: 3.5,
        sizeUnit: 'acres',
      }),
    });
    assert.equal(createRes.statusCode, 201);
    const created = JSON.parse(createRes.body).item;

    const listB = await farmsFn.handler({ httpMethod: 'GET', path: '/api/farms', headers: userB });
    assert.equal(JSON.parse(listB.body).items.length, 0);

    const listA = await farmsFn.handler({ httpMethod: 'GET', path: '/api/farms', headers: userA });
    assert.equal(JSON.parse(listA.body).items.length, 1);

    const delRes = await farmsFn.handler({
      httpMethod: 'DELETE',
      path: `/api/farms/${created.farmId}`,
      headers: userA,
      pathParameters: { id: created.farmId },
    });
    assert.equal(delRes.statusCode, 200);

    const noConsent = await alertsFn.handler({
      httpMethod: 'POST',
      path: '/api/alerts/subscribe',
      headers: userA,
      body: JSON.stringify({ email: 'farmer@example.com', consentGiven: false }),
    });
    assert.equal(noConsent.statusCode, 400);

    const withConsent = await alertsFn.handler({
      httpMethod: 'POST',
      path: '/api/alerts/subscribe',
      headers: userA,
      body: JSON.stringify({ email: 'farmer@example.com', consentGiven: true }),
    });
    assert.equal(withConsent.statusCode, 200);
    assert.equal(JSON.parse(withConsent.body).mode, 'disabled-by-default');
  });
});

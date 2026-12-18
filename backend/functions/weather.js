const { jsonResponse, errorResponse, parseCoordinates } = require('../services/validation');
const { fetchWeatherForecast, searchIndianLocations } = require('../services/weatherService');

exports.handler = async (event) => {
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'GET';
  if (method === 'OPTIONS') return jsonResponse(204, {});

  const path = event?.path || event?.rawPath || '';
  const qs = event?.queryStringParameters || {};

  try {
    if (path.endsWith('/geocode')) {
      const q = (qs.q || qs.name || '').trim();
      if (q.length < 2) {
        return errorResponse(400, 'Search query "q" must be at least 2 characters');
      }
      const results = await searchIndianLocations(q, Number(qs.count) || 8);
      return jsonResponse(200, { query: q, results });
    }

    const coords = parseCoordinates(qs.latitude, qs.longitude);
    if (!coords.valid) {
      return errorResponse(400, coords.error);
    }

    const forecast = await fetchWeatherForecast(coords.latitude, coords.longitude);
    return jsonResponse(200, forecast);
  } catch (err) {
    console.error('[weather.handler] error:', err?.message || err);
    return errorResponse(502, 'Unable to fetch weather data from Open-Meteo', 'UPSTREAM_UNAVAILABLE');
  }
};

const {
  jsonResponse,
  errorResponse,
  validateCropAndStage,
  safeJsonParse,
} = require('../services/validation');
const {
  assessCropRisks,
  compareCropRisks,
  simulateWeatherAssessment,
} = require('../risk-engine');

function pickSimArg(body, key, fallback) {
  return Object.prototype.hasOwnProperty.call(body, key) ? body[key] : fallback;
}

exports.handler = async (event) => {
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'POST';
  if (method === 'OPTIONS') return jsonResponse(204, {});

  const path = event?.path || event?.rawPath || '';
  const body = safeJsonParse(event?.body);
  if (!body) {
    return errorResponse(400, 'Valid JSON body is required');
  }

  try {
    if (path.endsWith('/compare')) {
      const cs = validateCropAndStage('wheat', body.growthStage || 'vegetative');
      if (!cs.valid) return errorResponse(400, cs.error);
      if (!body.weatherData || typeof body.weatherData !== 'object') {
        return errorResponse(400, 'weatherData with forecast temperature readings is required');
      }
      const comparison = compareCropRisks(body.weatherData, body.cropIds, cs.stageId);
      return jsonResponse(200, { comparison });
    }

    if (path.endsWith('/simulate')) {
      const cs = validateCropAndStage(body.cropId || 'wheat', body.growthStage || 'vegetative');
      if (!cs.valid) return errorResponse(400, cs.error);
      const sim = simulateWeatherAssessment({
        minTemp: pickSimArg(body, 'minTemp', 12),
        maxTemp: pickSimArg(body, 'maxTemp', 26),
        rain24h: pickSimArg(body, 'rain24h', 0),
        windKmh: pickSimArg(body, 'windKmh', 12),
        humidity: pickSimArg(body, 'humidity', 55),
        dryDays: pickSimArg(body, 'dryDays', 3),
        cropId: cs.cropId,
        stageId: cs.stageId,
      });
      return jsonResponse(200, sim);
    }

    const cs = validateCropAndStage(body.cropId || 'wheat', body.growthStage || 'vegetative');
    if (!cs.valid) return errorResponse(400, cs.error);
    if (!body.weatherData || typeof body.weatherData !== 'object') {
      return errorResponse(400, 'weatherData with forecast temperature readings is required');
    }

    const assessment = assessCropRisks(body.weatherData, cs.cropId, cs.stageId);
    return jsonResponse(200, { assessment });
  } catch (err) {
    if (err?.name === 'RiskValidationError') {
      return errorResponse(400, err.message, 'INVALID_WEATHER_DATA');
    }
    console.error('[risk.handler] error:', err?.message || err);
    return errorResponse(500, 'Risk calculation failed', 'RISK_ENGINE_ERROR');
  }
};

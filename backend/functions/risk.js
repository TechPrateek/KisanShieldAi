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
      if (!body.weatherData || !body.weatherData.hourly) {
        return errorResponse(400, 'weatherData with hourly forecast is required');
      }
      const comparison = compareCropRisks(body.weatherData, body.cropIds, cs.stageId);
      return jsonResponse(200, { comparison });
    }

    if (path.endsWith('/simulate')) {
      const cs = validateCropAndStage(body.cropId || 'wheat', body.growthStage || 'vegetative');
      if (!cs.valid) return errorResponse(400, cs.error);
      const sim = simulateWeatherAssessment({
        minTemp: Number(body.minTemp ?? 12),
        maxTemp: Number(body.maxTemp ?? 26),
        rain24h: Number(body.rain24h ?? 0),
        windKmh: Number(body.windKmh ?? 12),
        humidity: Number(body.humidity ?? 55),
        dryDays: Number(body.dryDays ?? 3),
        cropId: cs.cropId,
        stageId: cs.stageId,
      });
      return jsonResponse(200, sim);
    }

    const cs = validateCropAndStage(body.cropId || 'wheat', body.growthStage || 'vegetative');
    if (!cs.valid) return errorResponse(400, cs.error);
    if (!body.weatherData || !body.weatherData.hourly) {
      return errorResponse(400, 'weatherData with hourly forecast is required');
    }

    const assessment = assessCropRisks(body.weatherData, cs.cropId, cs.stageId);
    return jsonResponse(200, { assessment });
  } catch (err) {
    console.error('[risk.handler] error:', err?.message || err);
    return errorResponse(500, 'Risk calculation failed', 'RISK_ENGINE_ERROR');
  }
};

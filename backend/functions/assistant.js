const {
  jsonResponse,
  errorResponse,
  validateCropAndStage,
  safeJsonParse,
} = require('../services/validation');
const { generateAssistantResponse } = require('../services/bedrockService');

exports.handler = async (event) => {
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'POST';
  if (method === 'OPTIONS') return jsonResponse(204, {});

  const body = safeJsonParse(event?.body);
  if (!body) {
    return errorResponse(400, 'Valid JSON body is required');
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 2 || question.length > 500) {
    return errorResponse(400, 'Question must be between 2 and 500 characters');
  }

  const cs = validateCropAndStage(body.cropId || 'wheat', body.growthStage || 'vegetative');
  if (!cs.valid) {
    return errorResponse(400, cs.error);
  }

  const language = body.language === 'hi' ? 'hi' : 'en';
  if (!body.weatherData || typeof body.weatherData !== 'object') {
    return errorResponse(400, 'weatherData with forecast temperature readings is required', 'INVALID_WEATHER_DATA');
  }

  try {
    const result = await generateAssistantResponse({
      question,
      cropId: cs.cropId,
      growthStage: cs.stageId,
      weatherData: body.weatherData,
      locationLabel: typeof body.locationLabel === 'string' ? body.locationLabel.slice(0, 120) : 'India',
      language,
    });
    return jsonResponse(200, result);
  } catch (err) {
    if (err?.name === 'RiskValidationError') {
      return errorResponse(400, err.message, 'INVALID_WEATHER_DATA');
    }
    console.error('[assistant.handler] error:', err?.message || err);
    return errorResponse(500, 'Assistant failed to generate advisory', 'ASSISTANT_ERROR');
  }
};

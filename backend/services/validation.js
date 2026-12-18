const { CROPS, GROWTH_STAGES } = require('../risk-engine');

const ALLOWED_ORIGIN = process.env.CORS_ALLOW_ORIGIN || '*';

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-User-Id',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Cache-Control': 'no-store',
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(payload),
  };
}

function errorResponse(statusCode, message, code = 'BAD_REQUEST') {
  return jsonResponse(statusCode, {
    error: true,
    code,
    message,
  });
}

function parseCoordinates(latRaw, lonRaw) {
  const latStr = String(latRaw ?? '').trim();
  const lonStr = String(lonRaw ?? '').trim();
  if (!/^-?\d+(\.\d+)?$/.test(latStr) || !/^-?\d+(\.\d+)?$/.test(lonStr)) {
    return { valid: false, error: 'Latitude and longitude must be valid numbers' };
  }
  const latitude = Number(latStr);
  const longitude = Number(lonStr);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return { valid: false, error: 'Coordinates out of range (-90..90, -180..180)' };
  }
  return { valid: true, latitude, longitude };
}

function validateCropAndStage(cropId, stageId) {
  const crop = typeof cropId === 'string' ? cropId.trim().toLowerCase() : 'wheat';
  const stage = typeof stageId === 'string' ? stageId.trim().toLowerCase() : 'vegetative';
  if (!CROPS[crop]) {
    return { valid: false, error: `Unsupported crop: ${cropId}` };
  }
  if (!GROWTH_STAGES[stage]) {
    return { valid: false, error: `Unsupported growth stage: ${stageId}` };
  }
  return { valid: true, cropId: crop, stageId: stage };
}

function validateFarmInput(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid JSON request body' };
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    return { valid: false, error: 'Farm name must be between 2 and 80 characters' };
  }
  const locationName = typeof body.locationName === 'string' ? body.locationName.trim() : '';
  if (locationName.length < 2 || locationName.length > 120) {
    return { valid: false, error: 'Location name must be between 2 and 120 characters' };
  }
  const coords = parseCoordinates(body.latitude, body.longitude);
  if (!coords.valid) return coords;

  const cs = validateCropAndStage(body.cropId, body.growthStage);
  if (!cs.valid) return cs;

  const sowingDate = typeof body.sowingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.sowingDate)
    ? body.sowingDate
    : new Date().toISOString().slice(0, 10);

  const sizeValue = Number(body.sizeValue);
  if (!Number.isFinite(sizeValue) || sizeValue <= 0 || sizeValue > 50000) {
    return { valid: false, error: 'Farm size must be a positive number' };
  }
  const sizeUnit = ['acres', 'hectares', 'bigha'].includes(body.sizeUnit) ? body.sizeUnit : 'acres';

  return {
    valid: true,
    farm: {
      name,
      locationName,
      latitude: coords.latitude,
      longitude: coords.longitude,
      cropId: cs.cropId,
      growthStage: cs.stageId,
      sowingDate,
      sizeValue: Number(sizeValue.toFixed(2)),
      sizeUnit,
    },
  };
}

function extractUserId(event) {
  // 1. Verified Cognito JWT claim from API Gateway authorizer (production)
  const cognitoSub = event?.requestContext?.authorizer?.claims?.sub
    || event?.requestContext?.authorizer?.jwt?.claims?.sub;
  if (cognitoSub && typeof cognitoSub === 'string') {
    return `cognito#${cognitoSub}`;
  }

  // 2. Explicit client header for isolated guest/demo session (validated alphanumeric/UUID)
  const headers = event?.headers || {};
  const rawHeader = headers['x-user-id'] || headers['X-User-Id'] || '';
  const sanitized = String(rawHeader).trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (sanitized.length >= 6 && sanitized.length <= 64) {
    return `guest#${sanitized}`;
  }

  return 'guest#default';
}

function safeJsonParse(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

module.exports = {
  CORS_HEADERS,
  jsonResponse,
  errorResponse,
  parseCoordinates,
  validateCropAndStage,
  validateFarmInput,
  extractUserId,
  safeJsonParse,
};

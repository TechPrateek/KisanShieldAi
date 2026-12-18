const {
  jsonResponse,
  errorResponse,
  validateFarmInput,
  extractUserId,
  safeJsonParse,
} = require('../services/validation');
const {
  listFarms,
  createFarm,
  updateFarm,
  deleteFarm,
} = require('../services/dynamoService');

exports.handler = async (event) => {
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'GET';
  if (method === 'OPTIONS') return jsonResponse(204, {});

  const userId = extractUserId(event);
  const path = event?.path || event?.rawPath || '';
  const pathId = event?.pathParameters?.id || path.split('/').filter(Boolean).pop();
  const hasIdParam = Boolean(event?.pathParameters?.id) || (path.includes('/farms/') && pathId && pathId !== 'farms');

  try {
    if (method === 'GET') {
      const res = await listFarms(userId);
      return jsonResponse(200, { userId, ...res });
    }

    if (method === 'POST') {
      const body = safeJsonParse(event?.body);
      const parsed = validateFarmInput(body);
      if (!parsed.valid) return errorResponse(400, parsed.error);
      const res = await createFarm(userId, parsed.farm);
      return jsonResponse(201, res);
    }

    if (method === 'PUT') {
      if (!hasIdParam) return errorResponse(400, 'Farm ID is required');
      const body = safeJsonParse(event?.body);
      const parsed = validateFarmInput(body);
      if (!parsed.valid) return errorResponse(400, parsed.error);
      const res = await updateFarm(userId, pathId, parsed.farm);
      if (!res) return errorResponse(404, 'Farm not found', 'NOT_FOUND');
      return jsonResponse(200, res);
    }

    if (method === 'DELETE') {
      if (!hasIdParam) return errorResponse(400, 'Farm ID is required');
      const res = await deleteFarm(userId, pathId);
      if (!res) return errorResponse(404, 'Farm not found', 'NOT_FOUND');
      return jsonResponse(200, res);
    }

    return errorResponse(405, `Method ${method} not allowed`, 'METHOD_NOT_ALLOWED');
  } catch (err) {
    console.error('[farms.handler] error:', err?.message || err);
    return errorResponse(500, 'Farm storage operation failed', 'STORAGE_ERROR');
  }
};

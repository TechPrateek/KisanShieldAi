const {
  jsonResponse,
  errorResponse,
  extractUserId,
  safeJsonParse,
} = require('../services/validation');
const { getAlertState, saveAlertState } = require('../services/dynamoService');
const { subscribeEmailWithConsent, isSnsEnabled } = require('../services/snsService');

exports.handler = async (event) => {
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'GET';
  if (method === 'OPTIONS') return jsonResponse(204, {});

  const userId = extractUserId(event);
  const path = event?.path || event?.rawPath || '';

  try {
    if (method === 'GET') {
      const res = await getAlertState(userId);
      return jsonResponse(200, {
        snsEnabledOnBackend: isSnsEnabled(),
        ...res,
      });
    }

    const body = safeJsonParse(event?.body);
    if (!body) return errorResponse(400, 'Valid JSON body is required');

    if (path.endsWith('/subscribe')) {
      const subResult = await subscribeEmailWithConsent({
        email: body.email,
        consentGiven: Boolean(body.consentGiven),
      });
      if (!subResult.ok) {
        return errorResponse(400, subResult.message, subResult.status);
      }

      const current = await getAlertState(userId);
      const nextState = {
        ...current.state,
        preferences: {
          ...current.state.preferences,
          snsConsent: true,
          snsEndpoint: String(body.email).trim(),
          snsStatus: subResult.status,
        },
      };
      await saveAlertState(userId, nextState);
      return jsonResponse(200, { ...subResult, state: nextState });
    }

    if (path.endsWith('/preferences')) {
      const current = await getAlertState(userId);
      const prefs = body.preferences || {};
      const nextState = {
        preferences: {
          ...current.state.preferences,
          frost: prefs.frost ?? current.state.preferences.frost,
          heavyRainfall: prefs.heavyRainfall ?? current.state.preferences.heavyRainfall,
          heatStress: prefs.heatStress ?? current.state.preferences.heatStress,
          strongWinds: prefs.strongWinds ?? current.state.preferences.strongWinds,
          waterStress: prefs.waterStress ?? current.state.preferences.waterStress,
        },
        history: Array.isArray(body.history) ? body.history.slice(0, 100) : current.state.history,
      };
      const saved = await saveAlertState(userId, nextState);
      return jsonResponse(200, { snsEnabledOnBackend: isSnsEnabled(), ...saved });
    }

    return errorResponse(404, 'Unknown alerts route', 'NOT_FOUND');
  } catch (err) {
    console.error('[alerts.handler] error:', err?.message || err);
    return errorResponse(500, 'Alerts service failed', 'ALERTS_ERROR');
  }
};

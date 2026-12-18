const { fetchWeatherForecast } = require('../services/weatherService');
const { assessCropRisks } = require('../risk-engine');
const { publishWeatherAlert, isSnsEnabled } = require('../services/snsService');

/**
 * Optional EventBridge Scheduler Lambda handler for periodic weather risk checks.
 * Disabled by default in infrastructure/template.yaml (EnableScheduledChecks=false).
 */
exports.handler = async (event) => {
  const latitude = Number(event?.latitude ?? process.env.DEFAULT_CHECK_LAT ?? 28.4744);
  const longitude = Number(event?.longitude ?? process.env.DEFAULT_CHECK_LON ?? 77.504);
  const cropId = event?.cropId || 'wheat';
  const growthStage = event?.growthStage || 'flowering';

  const forecast = await fetchWeatherForecast(latitude, longitude);
  const assessment = assessCropRisks(forecast, cropId, growthStage);

  const urgent = assessment.indicators.filter((i) => i.level === 'high' || i.level === 'critical');
  let notification = { sent: false, reason: 'No high/critical triggers' };

  if (urgent.length > 0 && isSnsEnabled()) {
    const summary = urgent.map((u) => `${u.nameEn}: ${u.level.toUpperCase()} (${u.observedValue})`).join('\n');
    notification = await publishWeatherAlert({
      subject: `KisanShield Watch: ${assessment.crop.nameEn} (${assessment.overall.labelEn})`,
      message: `Weather triggers detected:\n${summary}\n\nDisclaimer: ${assessment.references.disclaimerEn}`,
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    overallLevel: assessment.overall.level,
    urgentCount: urgent.length,
    notification,
  };
};

/**
 * utils/recommendationEngine.js
 * Core logic: decides Solar / Wind / Hybrid based on thresholds
 *
 * Configurable thresholds — adjust these for regional calibration
 */

// ── Thresholds (configurable) ─────────────────────────────────────────
const THRESHOLDS = {
  // Solar irradiance in kWh/m²/day
  SOLAR_HIGH: 5.0,   // >= 5.0 → Solar is strong
  SOLAR_MEDIUM: 3.5, // >= 3.5 → Solar is acceptable

  // Wind speed in m/s
  WIND_HIGH: 5.0,    // >= 5.0 m/s → Wind is strong
  WIND_MEDIUM: 3.0,  // >= 3.0 m/s → Wind is acceptable
};

/**
 * Generate recommendation with confidence score and explanation
 *
 * @param {number} solarIrradiance  kWh/m²/day
 * @param {number} windSpeed        m/s
 * @returns {{ recommendation: string, confidence: number, reason: string, solarScore: number, windScore: number }}
 */
const getRecommendation = (solarIrradiance, windSpeed) => {
  // Normalize scores 0–100
  const solarScore = Math.min(100, Math.round((solarIrradiance / THRESHOLDS.SOLAR_HIGH) * 100));
  const windScore  = Math.min(100, Math.round((windSpeed / THRESHOLDS.WIND_HIGH) * 100));

  const solarHigh  = solarIrradiance >= THRESHOLDS.SOLAR_HIGH;
  const solarGood  = solarIrradiance >= THRESHOLDS.SOLAR_MEDIUM;
  const windHigh   = windSpeed >= THRESHOLDS.WIND_HIGH;
  const windGood   = windSpeed >= THRESHOLDS.WIND_MEDIUM;

  let recommendation, confidence, reason;

  if (solarHigh && windHigh) {
    recommendation = 'Hybrid';
    confidence     = Math.round((solarScore + windScore) / 2);
    reason = `Both solar irradiance (${solarIrradiance} kWh/m²/day) and wind speed (${windSpeed} m/s) are excellent. A hybrid system maximizes energy generation and grid independence.`;
  } else if (solarHigh && !windHigh) {
    recommendation = 'Solar';
    confidence     = solarScore;
    reason = `High solar irradiance (${solarIrradiance} kWh/m²/day) detected. Solar panels will deliver maximum ROI. Wind speed (${windSpeed} m/s) is insufficient for wind energy.`;
  } else if (windHigh && !solarHigh) {
    recommendation = 'Wind';
    confidence     = windScore;
    reason = `Strong wind speeds (${windSpeed} m/s) detected. Wind turbines are the optimal choice. Solar irradiance (${solarIrradiance} kWh/m²/day) is below optimal threshold.`;
  } else if (solarGood && windGood) {
    recommendation = 'Hybrid';
    confidence     = Math.round((solarScore + windScore) / 2);
    reason = `Both solar and wind conditions are moderate. A hybrid system provides reliability and compensates for individual variability.`;
  } else if (solarGood) {
    recommendation = 'Solar';
    confidence     = solarScore;
    reason = `Solar irradiance (${solarIrradiance} kWh/m²/day) is moderate-to-good. Solar is the safer investment. Wind conditions are not favorable.`;
  } else if (windGood) {
    recommendation = 'Wind';
    confidence     = windScore;
    reason = `Wind speed (${windSpeed} m/s) shows viable potential. Solar conditions are weak. Wind energy is recommended.`;
  } else {
    // Neither is strong — default to hybrid for future flexibility
    recommendation = 'Hybrid';
    confidence     = 40;
    reason = `Both solar and wind conditions are below optimal. A small hybrid system is recommended for energy security. Consider consulting a local expert for site assessment.`;
  }

  return { recommendation, confidence, reason, solarScore, windScore };
};

module.exports = { getRecommendation, THRESHOLDS };

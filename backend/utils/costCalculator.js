/**
 * utils/costCalculator.js
 * Calculates installation cost, monthly savings, and payback period
 * for Solar, Wind, and Hybrid energy systems.
 *
 * Costs (India market, 2024):
 *   Solar: ₹50,000 per kW
 *   Wind:  ₹70,000 per kW
 *   Hybrid: weighted average
 *
 * Electricity tariff: ₹7/unit (kWh) — configurable
 */

// ── Constants ────────────────────────────────────────────────────────
const COSTS = {
  SOLAR_PER_KW:  50000, // INR
  WIND_PER_KW:   70000, // INR
  ELECTRICITY_TARIFF: 7, // INR per kWh — India average
  SOLAR_SAVINGS_PERCENT: { min: 0.70, max: 0.90 }, // 70–90%
  WIND_SAVINGS_PERCENT:  { min: 0.65, max: 0.85 },
  SUN_HOURS_PER_DAY: 5, // Default avg if not computed from irradiance
  DAYS_PER_MONTH: 30,
  SYSTEM_EFFICIENCY: 0.80, // 80% overall system efficiency
};

/**
 * Calculate all financial metrics for a given energy type
 *
 * @param {string} type           'Solar' | 'Wind' | 'Hybrid'
 * @param {number} monthlyKwh     Monthly electricity consumption in kWh
 * @param {number} solarIrradiance kWh/m²/day from NASA API
 * @param {number} windSpeed      m/s from OWM
 * @returns {Object} Full cost breakdown
 */
const calculateCosts = (type, monthlyKwh, solarIrradiance, windSpeed) => {
  const currentBill = monthlyKwh * COSTS.ELECTRICITY_TARIFF;

  // Effective sun hours from irradiance (or fallback)
  const sunHours = solarIrradiance > 0 ? solarIrradiance * COSTS.SYSTEM_EFFICIENCY : COSTS.SUN_HOURS_PER_DAY;

  // Required kW capacity for solar
  const solarKW = monthlyKwh / (sunHours * COSTS.DAYS_PER_MONTH);

  // Wind: capacity factor ≈ wind_speed/12 (simplified)
  const windCapacityFactor = Math.min(windSpeed / 12, 0.45);
  const windKW = windCapacityFactor > 0
    ? monthlyKwh / (windCapacityFactor * 24 * COSTS.DAYS_PER_MONTH)
    : solarKW * 1.2;

  let requiredKW, costPerKW, savingsPct;

  switch (type) {
    case 'Solar':
      requiredKW = solarKW;
      costPerKW  = COSTS.SOLAR_PER_KW;
      savingsPct = (COSTS.SOLAR_SAVINGS_PERCENT.min + COSTS.SOLAR_SAVINGS_PERCENT.max) / 2;
      break;
    case 'Wind':
      requiredKW = windKW;
      costPerKW  = COSTS.WIND_PER_KW;
      savingsPct = (COSTS.WIND_SAVINGS_PERCENT.min + COSTS.WIND_SAVINGS_PERCENT.max) / 2;
      break;
    case 'Hybrid':
      // 60% solar + 40% wind
      requiredKW = solarKW * 0.6 + windKW * 0.4;
      costPerKW  = COSTS.SOLAR_PER_KW * 0.6 + COSTS.WIND_PER_KW * 0.4;
      savingsPct = 0.85; // Hybrid is more efficient overall
      break;
    default:
      throw new Error(`Unknown energy type: ${type}`);
  }

  const totalCost     = Math.round(requiredKW * costPerKW);
  const monthlySavings = Math.round(currentBill * savingsPct);
  const yearlySavings  = monthlySavings * 12;
  const paybackPeriod  = yearlySavings > 0 ? parseFloat((totalCost / yearlySavings).toFixed(1)) : 0;

  return {
    type,
    requiredKW:       parseFloat(requiredKW.toFixed(2)),
    installationCost: totalCost,
    monthlyBill:      Math.round(currentBill),
    monthlySavings,
    yearlySavings,
    paybackPeriod,
    savingsPercent:   Math.round(savingsPct * 100),
  };
};

/**
 * Calculate all three types and return a comparison matrix
 */
const calculateComparison = (monthlyKwh, solarIrradiance, windSpeed) => {
  const solar  = calculateCosts('Solar',  monthlyKwh, solarIrradiance, windSpeed);
  const wind   = calculateCosts('Wind',   monthlyKwh, solarIrradiance, windSpeed);
  const hybrid = calculateCosts('Hybrid', monthlyKwh, solarIrradiance, windSpeed);

  // Generate year-by-year payback projection (10 years)
  const projection = [];
  for (let year = 0; year <= 10; year++) {
    projection.push({
      year,
      solarNetCost:  Math.max(0, solar.installationCost  - solar.yearlySavings  * year),
      windNetCost:   Math.max(0, wind.installationCost   - wind.yearlySavings   * year),
      hybridNetCost: Math.max(0, hybrid.installationCost - hybrid.yearlySavings * year),
      solarSaved:    Math.min(solar.yearlySavings  * year, solar.installationCost),
      windSaved:     Math.min(wind.yearlySavings   * year, wind.installationCost),
      hybridSaved:   Math.min(hybrid.yearlySavings * year, hybrid.installationCost),
    });
  }

  return { solar, wind, hybrid, projection };
};

module.exports = { calculateCosts, calculateComparison, COSTS };

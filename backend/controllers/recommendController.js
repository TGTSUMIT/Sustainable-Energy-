/**
 * controllers/recommendController.js
 * Orchestrates the full recommendation pipeline:
 * 1. Fetch wind data (OpenWeatherMap)
 * 2. Fetch solar data (NASA POWER)
 * 3. Run recommendation engine
 * 4. Calculate costs
 * 5. Save to MongoDB
 * 6. Return full response
 */

const { getWindData }         = require('../services/weatherService');
const { getSolarData }        = require('../services/solarService');
const { getRecommendation }   = require('../utils/recommendationEngine');
const { calculateComparison } = require('../utils/costCalculator');
const Query                   = require('../models/Query');

const recommend = async (req, res) => {
  try {
    const {
      city,
      monthlyConsumption,
      budget,
      propertyType = 'residential',
      userId = null,
    } = req.body;

    // ── Input validation ─────────────────────────────────────────────
    if (!city || !monthlyConsumption || !budget) {
      return res.status(400).json({
        error: 'Missing required fields: city, monthlyConsumption, budget',
      });
    }
    if (monthlyConsumption <= 0 || budget <= 0) {
      return res.status(400).json({ error: 'Consumption and budget must be positive numbers' });
    }

    // ── Step 1: Fetch wind speed + coordinates ───────────────────────
    const windData = await getWindData(city);
    const { windSpeed, lat, lon, cityName, isMockData: windMock } = windData;

    // ── Step 2: Fetch solar irradiance ───────────────────────────────
    const solarData = await getSolarData(lat, lon);
    const { solarIrradiance, isMockData: solarMock } = solarData;

    // ── Step 3: Recommendation engine ────────────────────────────────
    const { recommendation, confidence, reason, solarScore, windScore } =
      getRecommendation(solarIrradiance, windSpeed);

    // ── Step 4: Cost calculations for all three types ─────────────────
    const { solar, wind, hybrid, projection } = calculateComparison(
      monthlyConsumption,
      solarIrradiance,
      windSpeed
    );

    // Pick the recommended type's data as primary
    const primaryData = { Solar: solar, Wind: wind, Hybrid: hybrid }[recommendation];

    // ── Step 5: Save query to MongoDB (Optional) ──────────────────────
    let queryId = 'temp-' + Date.now();
    let timestamp = new Date();
    try {
      const queryDoc = await Query.create({
        userId,
        city: cityName || city,
        monthlyConsumption,
        budget,
        propertyType,
        solarIrradiance,
        windSpeed,
        latitude: lat,
        longitude: lon,
        recommendation,
        confidence,
        requiredKW:       primaryData.requiredKW,
        installationCost: primaryData.installationCost,
        monthlyBill:      primaryData.monthlyBill,
        monthlySavings:   primaryData.monthlySavings,
        yearlySavings:    primaryData.yearlySavings,
        paybackPeriod:    primaryData.paybackPeriod,
        solarCost:    solar.installationCost,
        windCost:     wind.installationCost,
        hybridCost:   hybrid.installationCost,
        solarSavings: solar.monthlySavings,
        windSavings:  wind.monthlySavings,
        hybridSavings: hybrid.monthlySavings,
        solarPayback:  solar.paybackPeriod,
        windPayback:   wind.paybackPeriod,
        hybridPayback: hybrid.paybackPeriod,
      });
      queryId = queryDoc._id;
      timestamp = queryDoc.createdAt;
    } catch (dbErr) {
      console.warn('[recommendController] Skipped saving to DB (MongoDB not connected)');
    }

    // ── Step 6: Respond ───────────────────────────────────────────────
    return res.status(200).json({
      success: true,
      queryId,
      location: {
        city: cityName || city,
        lat,
        lon,
      },
      environmentalData: {
        solarIrradiance,
        windSpeed,
        solarScore,
        windScore,
        isMockData: windMock || solarMock || false,
      },
      recommendation: {
        type: recommendation,
        confidence,
        reason,
      },
      primary: primaryData,
      comparison: { solar, wind, hybrid },
      projection,
      timestamp,
    });
  } catch (err) {
    console.error('[recommendController] Error:', err.message);
    return res.status(500).json({ error: err.message || 'Recommendation failed' });
  }
};

module.exports = { recommend };

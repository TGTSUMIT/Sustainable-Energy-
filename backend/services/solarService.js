/**
 * services/solarService.js
 * Fetches solar irradiance from NASA POWER API (free, no key needed)
 * Endpoint: https://power.larc.nasa.gov/api/temporal/daily/point
 *
 * Parameter used: ALLSKY_SFC_SW_DWN → All Sky Surface Shortwave Downward Irradiance (kWh/m²/day)
 */

const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache

const NASA_BASE = 'https://power.larc.nasa.gov/api/temporal/monthly/point';

/**
 * Get average solar irradiance for a lat/lon using NASA POWER API
 * @param {number} lat
 * @param {number} lon
 * @returns {{ solarIrradiance: number, annualAvg: number }}
 */
const getSolarData = async (lat, lon) => {
  const cacheKey = `solar_${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[SolarService] Cache HIT for (${lat}, ${lon})`);
    return cached;
  }

  // Get current year range for NASA API
  const endYear = new Date().getFullYear() - 1;
  const startYear = endYear - 1; // 2-year average

  try {
    const response = await axios.get(NASA_BASE, {
      params: {
        parameters: 'ALLSKY_SFC_SW_DWN',
        community: 'RE',
        longitude: lon,
        latitude: lat,
        start: startYear,
        end: endYear,
        format: 'JSON',
      },
      timeout: 15000, // NASA API can be slow
    });

    const monthlyData = response.data?.properties?.parameter?.ALLSKY_SFC_SW_DWN;
    if (!monthlyData) throw new Error('Invalid NASA API response structure');

    // Calculate annual average excluding annual summary keys (e.g. "ANN")
    const values = Object.entries(monthlyData)
      .filter(([key]) => !key.endsWith('13')) // month 13 = annual avg in some formats
      .map(([, val]) => val)
      .filter((v) => v > 0 && v < 100); // filter invalid/fill values

    const annualAvg = values.reduce((a, b) => a + b, 0) / values.length;

    const result = {
      solarIrradiance: parseFloat(annualAvg.toFixed(2)),
      unit: 'kWh/m²/day',
      source: 'NASA POWER API',
    };

    cache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.warn('[SolarService] NASA API error — using mock data:', err.message);
    return getMockSolarData(lat);
  }
};

/**
 * Mock irradiance based on latitude (approximates India's solar potential)
 * Higher irradiance near Rajasthan/Gujarat (low lat), lower in NE India
 */
const getMockSolarData = (lat) => {
  let irradiance;
  if (lat < 15)       irradiance = 5.8; // South India (Tamil Nadu, Kerala)
  else if (lat < 20)  irradiance = 5.4; // Central (Maharashtra, Telangana)
  else if (lat < 25)  irradiance = 5.7; // Rajasthan, Gujarat belt
  else if (lat < 30)  irradiance = 5.0; // North India (Delhi, UP)
  else                irradiance = 4.4; // Himachal, J&K

  return {
    solarIrradiance: irradiance,
    unit: 'kWh/m²/day',
    source: 'Mock Data (NASA API unavailable)',
    isMockData: true,
  };
};

module.exports = { getSolarData };

/**
 * services/weatherService.js
 * Fetches wind speed from OpenWeatherMap API
 * and geocodes the city to lat/lon
 */

const axios = require('axios');
const NodeCache = require('node-cache');

// Cache weather data for 30 minutes to save API calls
const cache = new NodeCache({ stdTTL: 1800 });

const OWM_BASE = 'https://api.openweathermap.org/data/2.5';

/**
 * Fetch current weather (wind speed + coords) for a city
 * @param {string} city - City name (e.g. "Mumbai")
 * @returns {{ windSpeed: number, lat: number, lon: number, cityName: string }}
 */
const getWindData = async (city) => {
  const cacheKey = `wind_${city.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[WeatherService] Cache HIT for "${city}"`);
    return cached;
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'your_openweather_api_key_here') {
    // Return mock data if no API key configured
    console.warn('[WeatherService] No API key — returning mock wind data');
    return getMockWindData(city);
  }

  try {
    const response = await axios.get(`${OWM_BASE}/weather`, {
      params: { q: city, appid: apiKey, units: 'metric' },
      timeout: 8000,
    });

    const data = response.data;
    const result = {
      windSpeed: data.wind?.speed ?? 0,  // m/s
      lat: data.coord.lat,
      lon: data.coord.lon,
      cityName: data.name,
      country: data.sys.country,
    };

    cache.set(cacheKey, result);
    return result;
  } catch (err) {
    if (err.response?.status === 404) {
      throw new Error(`City "${city}" not found. Please check the spelling.`);
    }
    if (err.response?.status === 401) {
      throw new Error('Invalid OpenWeatherMap API key. Check your .env file.');
    }
    console.warn('[WeatherService] API error — falling back to mock data:', err.message);
    return getMockWindData(city);
  }
};

/**
 * Mock data generator for demo / when API key is missing
 * Uses rough estimates for Indian cities
 */
const getMockWindData = (city) => {
  const cityLower = city.toLowerCase();
  const cityMap = {
    mumbai:    { windSpeed: 4.2, lat: 19.076,  lon: 72.877 },
    delhi:     { windSpeed: 3.1, lat: 28.613,  lon: 77.209 },
    chennai:   { windSpeed: 5.8, lat: 13.083,  lon: 80.270 },
    kolkata:   { windSpeed: 3.5, lat: 22.572,  lon: 88.363 },
    bangalore: { windSpeed: 2.9, lat: 12.971,  lon: 77.594 },
    hyderabad: { windSpeed: 3.7, lat: 17.385,  lon: 78.486 },
    pune:      { windSpeed: 3.3, lat: 18.520,  lon: 73.856 },
    jaipur:    { windSpeed: 4.5, lat: 26.912,  lon: 75.787 },
    ahmedabad: { windSpeed: 4.8, lat: 23.022,  lon: 72.571 },
    surat:     { windSpeed: 5.1, lat: 21.170,  lon: 72.831 },
  };

  const found = cityMap[cityLower];
  return {
    windSpeed: found?.windSpeed ?? 3.5,
    lat:       found?.lat       ?? 20.593,
    lon:       found?.lon       ?? 78.963,
    cityName:  city,
    country:   'IN',
    isMockData: true,
  };
};

module.exports = { getWindData };

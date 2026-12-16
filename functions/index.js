const { HttpsError, onCall } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { logger } = require('firebase-functions');
const { sanitizeSearchQuery, toFoodResult } = require('./usda');

const usdaApiKey = defineSecret('USDA_API_KEY');

exports.searchUsdaFoods = onCall(
  {
    secrets: [usdaApiKey],
    timeoutSeconds: 30,
    maxInstances: 5
  },
  async request => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to search USDA foods.');
    }

    const query = sanitizeSearchQuery(request.data?.query);
    if (!query) {
      throw new HttpsError('invalid-argument', 'Enter a search term between 2 and 80 characters.');
    }

    const apiKey = usdaApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'The USDA API key is not configured.');
    }

    try {
      const response = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            dataType: ['Foundation', 'SR Legacy'],
            pageSize: 10,
            pageNumber: 1
          })
        }
      );

      if (response.status === 429) {
        throw new HttpsError('resource-exhausted', 'USDA search is temporarily rate-limited. Try again shortly.');
      }
      if (!response.ok) {
        logger.error('FoodData Central returned an unsuccessful response', { status: response.status });
        throw new HttpsError('unavailable', 'FoodData Central could not complete the search.');
      }

      const data = await response.json();
      return {
        foods: Array.isArray(data.foods)
          ? data.foods.map(toFoodResult).filter(Boolean)
          : []
      };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      logger.error('FoodData Central search failed');
      throw new HttpsError('unavailable', 'FoodData Central is unavailable. Try again shortly.');
    }
  }
);

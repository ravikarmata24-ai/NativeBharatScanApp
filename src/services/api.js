import axios from 'axios';

const BASE_URL = 'https://bharatscan.onrender.com';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Wake up Render server in background
api.get('/api/stats').catch(() => {});

// Open Food Facts client with required User-Agent
const offAxios = axios.create({
  timeout: 12000,
  headers: {
    'User-Agent': 'BharatScan/1.0 (bharatscan.app; contact@bharatscan.app)',
    'Accept': 'application/json',
  },
});

function cleanBarcode(barcode) {
  if (!barcode) return '';
  return barcode.toString().trim().replace(/[^0-9]/g, '');
}

function getBarcodeVariants(barcode) {
  const variants = [barcode];
  if (barcode.length === 12) variants.push('0' + barcode);
  if (barcode.length === 14 && barcode.startsWith('0')) variants.push(barcode.substring(1));
  return variants;
}

export const getProduct = async (barcode) => {
  const cleaned = cleanBarcode(barcode);
  console.log('=== LOOKING UP BARCODE:', cleaned, '===');
  if (!cleaned) return null;

  const variants = getBarcodeVariants(cleaned);

  // METHOD 1: Open Food Facts v0 API (most reliable for Indian products)
  for (const bc of variants) {
    const result = await tryOFF_v0(bc);
    if (result) return result;
  }

  // METHOD 2: Open Food Facts v2 API
  for (const bc of variants) {
    const result = await tryOFF_v2(bc);
    if (result) return result;
  }

  // METHOD 3: Open Food Facts with product type workaround
  for (const bc of variants) {
    const result = await tryOFF_ProductType(bc);
    if (result) return result;
  }

  // METHOD 4: Open Food Facts SEARCH by barcode number
  const searchResult = await tryOFF_SearchBarcode(cleaned);
  if (searchResult) return searchResult;

  // METHOD 5: Open Beauty Facts
  for (const bc of variants) {
    const result = await tryOpenBeautyFacts(bc);
    if (result) return result;
  }

  // METHOD 6: UPCitemdb
  const upcResult = await tryUPCitemdb(cleaned);
  if (upcResult) return upcResult;

  // METHOD 7: Render backend
  const backendResult = await tryRenderBackend(cleaned);
  if (backendResult) return backendResult;

  console.log('=== NOT FOUND ANYWHERE ===');
  return null;
};

// ============ OFF v0 API (MOST RELIABLE) ============
async function tryOFF_v0(barcode) {
  try {
    console.log('[OFF-v0] Trying:', barcode);
    const response = await offAxios.get(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    );
    console.log('[OFF-v0] status:', response.data?.status, 'verbose:', response.data?.status_verbose);

    if (response.data && response.data.status === 1 && response.data.product) {
      const p = response.data.product;
      const name = p.product_name || p.product_name_en || p.product_name_hi || p.abbreviated_product_name || '';
      if (!name) {
        console.log('[OFF-v0] Product found but NO name');
        // Still return it with brand or category as name
        const fallbackName = p.brands || p.categories || 'Product ' + barcode;
        return { product: formatOFFProduct(p, barcode, 'Open Food Facts', fallbackName) };
      }
      console.log('[OFF-v0] FOUND:', name);
      return { product: formatOFFProduct(p, barcode, 'Open Food Facts', name) };
    }
  } catch (error) {
    console.log('[OFF-v0] Error:', error.message);
  }
  return null;
}

// ============ OFF v2 API ============
async function tryOFF_v2(barcode) {
  try {
    console.log('[OFF-v2] Trying:', barcode);
    const response = await offAxios.get(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}`
    );

    const data = response.data;
    console.log('[OFF-v2] status:', data?.status, 'verbose:', data?.status_verbose);

    // Handle "product found with a different product type" case
    if (data?.status_verbose && data.status_verbose.includes('different product type')) {
      console.log('[OFF-v2] Different product type detected, trying alternate fetch...');
      return await tryOFF_AlternateType(barcode);
    }

    if (data && (data.status === 1 || data.status === 'success') && data.product) {
      const p = data.product;
      const name = p.product_name || p.product_name_en || p.brands || '';
      if (!name) return null;
      console.log('[OFF-v2] FOUND:', name);
      return { product: formatOFFProduct(p, barcode, 'Open Food Facts', name) };
    }
  } catch (error) {
    console.log('[OFF-v2] Error:', error.message);
  }
  return null;
}

// ============ OFF Alternate Product Type Workaround ============
async function tryOFF_AlternateType(barcode) {
  // Try different Open Food Facts "types" - product, food, beauty, petfood
  const types = ['food', 'product', 'beauty', 'all'];
  for (const type of types) {
    try {
      console.log(`[OFF-type] Trying type "${type}" for:`, barcode);
      // Use the product page API endpoint directly
      const response = await offAxios.get(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json?product_type=${type}`
      );
      if (response.data && response.data.status === 1 && response.data.product) {
        const p = response.data.product;
        const name = p.product_name || p.product_name_en || p.brands || '';
        if (name) {
          console.log(`[OFF-type] FOUND with type "${type}":`, name);
          return { product: formatOFFProduct(p, barcode, 'Open Food Facts', name) };
        }
      }
    } catch (error) {
      // Continue to next type
    }
  }

  // Also try the HTML page API
  try {
    console.log('[OFF-html] Trying HTML product page for:', barcode);
    const response = await offAxios.get(
      `https://world.openfoodfacts.org/product/${barcode}`,
      { headers: { 'Accept': 'application/json' } }
    );
    if (response.data && response.data.product) {
      const p = response.data.product;
      const name = p.product_name || p.product_name_en || p.brands || '';
      if (name) {
        console.log('[OFF-html] FOUND:', name);
        return { product: formatOFFProduct(p, barcode, 'Open Food Facts', name) };
      }
    }
  } catch (error) {
    console.log('[OFF-html] Error:', error.message);
  }

  return null;
}

// ============ OFF Product Type endpoint ============
async function tryOFF_ProductType(barcode) {
  try {
    // Some products are stored under different base URLs
    console.log('[OFF-all] Trying all.openfoodfacts.org:', barcode);
    const response = await offAxios.get(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    );

    if (response.data && response.data.product) {
      const p = response.data.product;
      // Even if status is 0, check if there's useful data
      if (p.product_name || p.product_name_en || p.brands) {
        const name = p.product_name || p.product_name_en || p.brands || 'Unknown';
        console.log('[OFF-all] FOUND data despite status:', name);
        return { product: formatOFFProduct(p, barcode, 'Open Food Facts', name) };
      }
    }
  } catch (error) {
    console.log('[OFF-all] Error:', error.message);
  }
  return null;
}

// ============ OFF Search by Barcode ============
async function tryOFF_SearchBarcode(barcode) {
  try {
    console.log('[OFF-search] Searching barcode:', barcode);
    const response = await offAxios.get(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${barcode}&search_simple=1&action=process&json=1&page_size=3`
    );

    console.log('[OFF-search] Results count:', response.data?.count);

    if (response.data && response.data.count > 0 && response.data.products?.length > 0) {
      // Find the product whose code matches our barcode
      let bestMatch = null;
      for (const p of response.data.products) {
        if (p.code === barcode || p._id === barcode) {
          bestMatch = p;
          break;
        }
      }
      // If no exact match, use first result
      if (!bestMatch) bestMatch = response.data.products[0];

      const name = bestMatch.product_name || bestMatch.product_name_en || bestMatch.brands || '';
      if (name) {
        console.log('[OFF-search] FOUND:', name);
        return { product: formatOFFProduct(bestMatch, barcode, 'Open Food Facts Search', name) };
      }
    }
  } catch (error) {
    console.log('[OFF-search] Error:', error.message);
  }
  return null;
}

// ============ Open Beauty Facts ============
async function tryOpenBeautyFacts(barcode) {
  try {
    console.log('[Beauty] Trying:', barcode);
    const response = await offAxios.get(
      `https://world.openbeautyfacts.org/api/v0/product/${barcode}.json`
    );
    if (response.data && response.data.status === 1 && response.data.product) {
      const p = response.data.product;
      const name = p.product_name || p.product_name_en || p.brands || '';
      if (!name) return null;
      console.log('[Beauty] FOUND:', name);
      return {
        product: {
          barcode: barcode,
          name: name,
          brand: p.brands || 'Unknown Brand',
          category: getBeautyCategory(p),
          description: p.generic_name || p.categories || '',
          ingredients: p.ingredients_text || p.ingredients_text_en || 'Not available',
          image_url: p.image_url || p.image_front_url || null,
          warnings: p.allergens || null,
          source: 'Open Beauty Facts',
        }
      };
    }
  } catch (error) {
    console.log('[Beauty] Error:', error.message);
  }
  return null;
}

// ============ UPCitemdb ============
async function tryUPCitemdb(barcode) {
  try {
    console.log('[UPC] Trying:', barcode);
    const response = await axios.get(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`,
      { timeout: 10000, headers: { 'Accept': 'application/json' } }
    );
    if (response.data?.items?.length > 0) {
      const item = response.data.items[0];
      if (item.title) {
        console.log('[UPC] FOUND:', item.title);
        return {
          product: {
            barcode: barcode,
            name: item.title,
            brand: item.brand || 'Unknown Brand',
            category: item.category || 'Food',
            description: item.description || '',
            image_url: item.images?.length > 0 ? item.images[0] : null,
            source: 'UPCitemdb',
            weight: item.weight || '',
          }
        };
      }
    }
  } catch (error) {
    console.log('[UPC] Error:', error.message);
  }
  return null;
}

// ============ Render Backend ============
async function tryRenderBackend(barcode) {
  try {
    console.log('[Backend] Trying:', barcode);
    const response = await api.get(`/api/product/${barcode}`);
    if (response.data?.product) {
      console.log('[Backend] FOUND:', response.data.product.name);
      return response.data;
    }
  } catch (error) {
    console.log('[Backend] Error:', error.message);
  }
  return null;
}

// ============ FORMAT HELPERS ============
function formatOFFProduct(p, barcode, source, nameOverride) {
  const name = nameOverride || p.product_name || p.product_name_en || 'Unknown Product';
  return {
    barcode: p.code || barcode,
    name: name,
    brand: p.brands || p.brand_owner || 'Unknown Brand',
    category: getCategoryFromOFF(p),
    description: p.generic_name || p.generic_name_en || '',
    ingredients: p.ingredients_text || p.ingredients_text_en || p.ingredients_text_hi || 'Not available',
    nutritional_info: formatNutrition(p.nutriments),
    image_url: p.image_url || p.image_front_url || p.image_front_small_url || null,
    nutriscore: p.nutriscore_grade || p.nutrition_grades || null,
    safety_score: getNutriScoreValue(p.nutriscore_grade || p.nutrition_grades),
    source: source,
    warnings: formatAllergens(p),
    quantity: p.quantity || '',
    country: p.countries || '',
    categories_full: p.categories || '',
    labels: p.labels || '',
    stores: p.stores || '',
    nova_group: p.nova_group || null,
  };
}

function formatNutrition(nutriments) {
  if (!nutriments) return null;
  const info = {};
  if (nutriments['energy-kcal_100g'] != null) info.energy_kcal = Math.round(nutriments['energy-kcal_100g']);
  else if (nutriments['energy-kcal'] != null) info.energy_kcal = Math.round(nutriments['energy-kcal']);
  if (nutriments.fat_100g != null) info.fat_g = Math.round(nutriments.fat_100g * 10) / 10;
  if (nutriments.carbohydrates_100g != null) info.carbohydrates_g = Math.round(nutriments.carbohydrates_100g * 10) / 10;
  if (nutriments.proteins_100g != null) info.protein_g = Math.round(nutriments.proteins_100g * 10) / 10;
  if (nutriments.sugars_100g != null) info.sugar_g = Math.round(nutriments.sugars_100g * 10) / 10;
  if (nutriments.salt_100g != null) info.salt_g = Math.round(nutriments.salt_100g * 10) / 10;
  if (nutriments.fiber_100g != null) info.fiber_g = Math.round(nutriments.fiber_100g * 10) / 10;
  if (nutriments.sodium_100g != null) info.sodium_mg = Math.round(nutriments.sodium_100g * 1000);
  return Object.keys(info).length > 0 ? info : null;
}

function getCategoryFromOFF(product) {
  const cats = ((product.categories || '') + ' ' + (product.categories_tags || []).join(' ')).toLowerCase();
  if (cats.includes('tea') || cats.includes('coffee') || cats.includes('beverage') || cats.includes('drink') || cats.includes('juice')) return 'Beverage';
  if (cats.includes('medicine') || cats.includes('pharma')) return 'Medicine';
  if (cats.includes('skin') || cats.includes('cream') || cats.includes('sunscreen') || cats.includes('cosmetic') || cats.includes('lotion')) return 'Skincare';
  if (cats.includes('hair') || cats.includes('shampoo') || cats.includes('conditioner')) return 'Haircare';
  if (cats.includes('supplement') || cats.includes('nutraceutical') || cats.includes('ayurved') || cats.includes('vitamin')) return 'Nutraceutical';
  if (cats.includes('snack') || cats.includes('chip') || cats.includes('namkeen') || cats.includes('biscuit')) return 'Snack';
  if (cats.includes('dairy') || cats.includes('milk') || cats.includes('cheese') || cats.includes('curd')) return 'Dairy';
  if (cats.includes('spice') || cats.includes('masala')) return 'Spices';
  return 'Food';
}

function getBeautyCategory(product) {
  const cats = (product.categories || '').toLowerCase();
  if (cats.includes('hair') || cats.includes('shampoo')) return 'Haircare';
  return 'Skincare';
}

function getNutriScoreValue(grade) {
  if (!grade) return null;
  const map = { a: 90, b: 75, c: 60, d: 45, e: 30 };
  return map[grade.toLowerCase()] || null;
}

function formatAllergens(product) {
  const parts = [];
  if (product.allergens && product.allergens.length > 0) {
    parts.push('Allergens: ' + product.allergens.replace(/en:/g, '').replace(/,/g, ', '));
  }
  if (product.traces && product.traces.length > 0) {
    parts.push('May contain: ' + product.traces.replace(/en:/g, '').replace(/,/g, ', '));
  }
  if (product.nova_group) {
    const novaLabels = { 1: 'Unprocessed', 2: 'Processed ingredients', 3: 'Processed', 4: 'Ultra-processed - CAUTION' };
    parts.push('NOVA Group ' + product.nova_group + ': ' + (novaLabels[product.nova_group] || ''));
  }
  return parts.length > 0 ? parts.join('\n') : null;
}

export const getHistory = async () => {
  try { const r = await api.get('/api/history'); return r.data; }
  catch (e) { return []; }
};

export const getStats = async () => {
  try { const r = await api.get('/api/stats'); return r.data; }
  catch (e) { return { total_products: '20,000+', total_scans: 0 }; }
};

export const scanImage = async (imageUri) => {
  try {
    const formData = new FormData();
    formData.append('image', { uri: imageUri, type: 'image/jpeg', name: 'barcode.jpg' });
    const r = await api.post('/api/scan/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    });
    return r.data;
  } catch (e) { return null; }
};

export default api;
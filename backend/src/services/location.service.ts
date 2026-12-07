import { env } from '../config/env.js';

export interface LocationSuggestion {
  id: string;
  label: string;
  area: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  resultType: string;
}

interface GeoapifyFeature {
  properties?: {
    place_id?: string;
    name?: string;
    suburb?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
    country_code?: string;
    lat?: number;
    lon?: number;
    result_type?: string;
  };
}

interface GeoapifyResponse {
  features?: GeoapifyFeature[];
}

function toSuggestion(feature: GeoapifyFeature): LocationSuggestion | null {
  const props = feature.properties;
  if (!props || typeof props.lat !== 'number' || typeof props.lon !== 'number') return null;

  const area = props.suburb || props.district || props.name || props.city || props.county || '';
  const city = props.city || props.county || props.state || '';
  const region = props.state || '';
  const country = props.country || '';
  const labelParts = [area, city !== area ? city : '', country].filter(Boolean);
  const label = labelParts.join(', ').slice(0, 100);
  if (!label) return null;

  return {
    id: props.place_id || `${props.lat},${props.lon}`,
    label,
    area,
    city,
    region,
    country,
    countryCode: props.country_code || '',
    latitude: props.lat,
    longitude: props.lon,
    resultType: props.result_type || 'locality',
  };
}

export async function searchLocations(query: string): Promise<LocationSuggestion[]> {
  if (!env.GEOAPIFY_API_KEY) {
    throw Object.assign(new Error('Location search is not configured'), { status: 503 });
  }

  const params = new URLSearchParams({
    text: query,
    type: 'locality',
    limit: '6',
    apiKey: env.GEOAPIFY_API_KEY,
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw Object.assign(new Error('Location provider could not complete the search'), { status: 502 });
    }
    const data = await response.json() as GeoapifyResponse;
    return (data.features || []).map(toSuggestion).filter((item): item is LocationSuggestion => item !== null);
  } catch (error) {
    if (error instanceof Error && 'status' in error) throw error;
    throw Object.assign(new Error('Location search is temporarily unavailable'), { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}

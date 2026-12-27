import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseSpaceWeatherPayloads } = require('../js/ephemeris.js');

const KP_FEED_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
const WIND_FEED_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json';

const SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
  'X-Content-Type-Options': 'nosniff',
};

async function fetchJsonSafe(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(4500),
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Upstream HTTP ${response.status}`);
  }
  return response.json();
}

export async function GET() {
  const [kpResult, windResult] = await Promise.allSettled([
    fetchJsonSafe(KP_FEED_URL),
    fetchJsonSafe(WIND_FEED_URL),
  ]);

  const kpData = kpResult.status === 'fulfilled' ? kpResult.value : null;
  const windData = windResult.status === 'fulfilled' ? windResult.value : null;
  const telemetry = parseSpaceWeatherPayloads(kpData, windData);

  return new Response(JSON.stringify(telemetry), {
    status: 200,
    headers: SECURITY_HEADERS,
  });
}

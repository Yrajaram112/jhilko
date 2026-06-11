import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Jhilko load test — 100 VUs mixed browse + catalog.
 * Run: k6 run scripts/k6/load-test.js
 * Requires API on :4000 and web on :3000 (or set BASE_URL / API_URL).
 */
export const options = {
  vus: 100,
  duration: '2m',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    checks: ['rate>0.95'],
  },
};

const WEB = __ENV.BASE_URL ?? 'http://localhost:3000';
const API = __ENV.API_URL ?? 'http://localhost:4000/api/v1';

export default function loadTest() {
  const catalog = http.get(`${API}/products?citySlug=butwal&limit=20`);
  check(catalog, {
    'catalog 200': (r) => r.status === 200,
    'catalog p95 ok': (r) => r.timings.duration < 500,
  });

  const home = http.get(`${WEB}/products`);
  check(home, { 'products page 200': (r) => r.status === 200 });

  sleep(Math.random() * 2 + 0.5);
}

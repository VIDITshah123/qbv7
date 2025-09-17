#!/usr/bin/env node

/**
 * Seed Feature Requests from CSV
 * - Logs in to backend to obtain JWT
 * - Reads CSV rows and POSTs to /api/feature-requests
 *
 * Usage:
 *   node scripts/seed_feature_requests.js [path/to/csv]
 *
 * Env (optional):
 *   BASE_URL (default: http://localhost:5000)
 *   ADMIN_USERNAME (default: admin)
 *   ADMIN_PASSWORD (default: Admin@123)
 */

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const axios = require('axios');
require('dotenv').config();

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const USERNAME = process.env.ADMIN_USERNAME || 'admin';
const PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

const inputCsv = process.argv[2] || path.join(__dirname, 'feature_requests_seed.csv');

async function login() {
  const url = `${BASE_URL}/api/authentication/login`;
  const payload = { username: USERNAME, password: PASSWORD };
  const { data } = await axios.post(url, payload, { headers: { 'Content-Type': 'application/json' } });
  // Expect data.token or similar; adapt if backend returns different shape
  const token = data.token || data.accessToken || data.jwt || data?.data?.token;
  if (!token) {
    throw new Error('Login succeeded but no token returned. Response keys: ' + Object.keys(data));
  }
  return token;
}

function readCsv(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

async function postFeatureRequest(token, row) {
  const url = `${BASE_URL}/api/feature-requests`;
  const payload = {
    main_function: row.main_function?.trim() || '',
    sub_function: row.sub_function?.trim() || '',
    feature_name: row.feature_name?.trim() || '',
    feature_description: row.feature_description?.trim() || '',
    benefits: row.benefits?.trim() || '',
    priority: row.priority?.trim() || 'Medium',
  };

  // Basic validation similar to backend required fields
  const required = ['main_function', 'feature_name', 'feature_description', 'priority'];
  const missing = required.filter((k) => !payload[k]);
  if (missing.length) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }

  const { data } = await axios.post(url, payload, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  return data;
}

(async () => {
  try {
    if (!fs.existsSync(inputCsv)) {
      console.error(`CSV not found: ${inputCsv}`);
      process.exit(1);
    }

    console.log(`Logging in to ${BASE_URL} as ${USERNAME} ...`);
    const token = await login();
    console.log('Login successful.');

    console.log(`Reading CSV: ${inputCsv}`);
    const rows = await readCsv(inputCsv);
    console.log(`Found ${rows.length} rows. Seeding...`);

    let success = 0;
    let failed = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const label = row.feature_name || `Row ${i + 1}`;
      try {
        const res = await postFeatureRequest(token, row);
        console.log(`✅ [${i + 1}/${rows.length}] Created: ${label} (id: ${res.feature_request_id || res.id || 'n/a'})`);
        success++;
      } catch (err) {
        const status = err.response?.status;
        const msg = err.response?.data?.error || err.message;
        console.error(`❌ [${i + 1}/${rows.length}] Failed: ${label} - (${status || 'ERR'}) ${msg}`);
        failed++;
      }
    }

    console.log(`\nDone. Success: ${success}, Failed: ${failed}`);
    process.exit(failed ? 1 : 0);
  } catch (e) {
    console.error('Seeder error:', e.message);
    process.exit(1);
  }
})();

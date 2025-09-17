/**
 * Script to enable the bulk user upload feature toggle.
 * Usage: node scripts/enable_bulk_upload_toggle.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to the database
const dbPath = path.join(__dirname, '../db/base.db');
const featureNameToEnable = 'route_users_bulk_upload';

async function enableFeatureToggle() {
  const db = new sqlite3.Database(dbPath);

  try {
    await new Promise((resolve, reject) => {
      db.run(`UPDATE base_feature_toggle SET is_enabled = 1 WHERE feature_name = ?`, [featureNameToEnable], function(err) {
        if (err) {
          console.error('Error enabling feature toggle:', err.message);
          return reject(err);
        }
        if (this.changes > 0) {
          console.log(`Successfully enabled feature toggle: ${featureNameToEnable}`);
        } else {
          console.log(`Feature toggle '${featureNameToEnable}' not found or already enabled.`);
        }
        resolve();
      });
    });
  } catch (error) {
    console.error('Operation failed:', error);
  } finally {
    db.close((err) => {
      if (err) {
        console.error('Error closing the database:', err.message);
      }
    });
  }
}

enableFeatureToggle();

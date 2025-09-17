const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function login(page) {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  console.log('--- Logging in as admin ---');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });

  try {
    // If already authenticated, app may redirect to dashboard immediately
    const onDashboard = await page.evaluate(() => window.location.pathname.startsWith('/dashboard'));
    if (onDashboard) {
      await page.waitForSelector('h2', { visible: true, timeout: 5000 });
      console.log('--- Already authenticated, on dashboard ---');
      return page;
    }

    // Otherwise, perform login normally
    await page.waitForSelector('input[name="username"]', { visible: true, timeout: 10000 });
    await page.type('input[name="username"]', username || '');
    await page.type('input[name="password"]', password || '');

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('button[type="submit"]'),
    ]);

    // Verify successful login
    await page.waitForFunction(
      () => window.location.pathname.startsWith('/dashboard'),
      { timeout: 10000 }
    );
    await page.waitForSelector('h2', { visible: true, timeout: 5000 });
    console.log('--- Login successful ---');
    return page;
  } catch (error) {
    console.error('Login failed:', error.message);
    throw new Error('Login verification failed.');
  }
}

module.exports = { login };

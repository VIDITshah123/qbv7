const puppeteer = require('puppeteer');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { login } = require('../test-helpers');

const testDataPath = path.join(__dirname, 'feature_requests_test_data.csv');
const screenshotsPath = path.join(__dirname, '..', 'screenshots');

// Ensure screenshots directory exists
if (!fs.existsSync(screenshotsPath)) {
  fs.mkdirSync(screenshotsPath, { recursive: true });
}

const readTestData = () => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(testDataPath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
};

(async () => {
  const testData = await readTestData();
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await login(page);

  for (let i = 0; i < testData.length; i++) {
    const row = testData[i];
    const {
      action,
      main_function,
      sub_function,
      feature_name,
      feature_description,
      benefits,
      priority,
      expected_result
    } = row;

    const testIndex = i + 1;
    let testStatus = 'failed';

    console.log(`--- Running test case ${testIndex}: action='${action}', feature_name='${feature_name}' ---`);

    try {
      // Navigate to Feature Request form page
      await page.goto('http://localhost:3000/feature-requests/new', { waitUntil: 'networkidle2' });
      await page.waitForSelector('form', { visible: true });

      if (action === 'create') {
        // Fill fields
        await page.type('input[name="main_function"]', main_function);
        if (sub_function) {
          await page.type('input[name="sub_function"]', sub_function);
        }
        await page.type('input[name="feature_name"]', feature_name);
        await page.type('textarea[name="feature_description"]', feature_description);
        if (benefits) {
          await page.type('textarea[name="benefits"]', benefits);
        }

        // Select Priority (MUI Select)
        await page.click('#priority');
        await page.waitForSelector('[role="listbox"] [role="option"]', { visible: true });
        // Choose the desired priority option without using XPath
        const found = await page.evaluate((targetText) => {
          const options = Array.from(document.querySelectorAll('[role="listbox"] [role="option"]'));
          const match = options.find(o => (o.textContent || '').trim().includes(targetText));
          if (match) { match.click(); return true; }
          return false;
        }, priority);
        if (!found) {
          throw new Error(`Priority option not found: ${priority}`);
        }

        // Submit form
        await page.click('button[type="submit"]');

        // Wait for toast and validate
        await page.waitForSelector('.toast-body, .Toastify__toast-body', { visible: true, timeout: 10000 });
        const toastText = await page.evaluate(() => {
          const el = document.querySelector('.toast-body') || document.querySelector('.Toastify__toast-body');
          return el ? el.textContent : '';
        });

        if (toastText && toastText.toLowerCase().includes('submitted successfully')) {
          testStatus = 'passed';
        }
      }
    } catch (error) {
      console.error(`Test case ${testIndex} error:`, error.message);
      testStatus = 'failed';
    } finally {
      const screenshotName = `feature-requests-test-${testIndex}-${action}-${feature_name.replace(/\s+/g, '-')}-${testStatus}.png`;
      await page.screenshot({ path: path.join(screenshotsPath, screenshotName), fullPage: true });
      console.log(`Result: ${testStatus}`);
      console.log(`Screenshot saved to ${screenshotName}`);
    }
  }

  await browser.close();
  console.log('--- Feature Request form tests completed. ---');
})();

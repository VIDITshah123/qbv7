const puppeteer = require('puppeteer');
const path = require('path');
const { login } = require('../test-helpers');

const uploadFilePath = path.join(__dirname, '..', 'bulk_upload_users.csv');
const screenshotsPath = path.join(__dirname, '..', 'screenshots');

(async () => {
  console.log('--- Starting bulk user upload test ---');
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  let testStatus = 'failed';

  try {
    // 1. Login
    await login(page);
    console.log('Logged in successfully.');

    // 2. Navigate to bulk upload page
    await page.goto('http://localhost:3000/users/bulk-upload', { waitUntil: 'networkidle2' });
    console.log('Navigated to bulk upload page.');

    // 3. Upload the file
    const fileInputSelector = 'input[type="file"]';
    await page.waitForSelector(fileInputSelector);
    const fileInput = await page.$(fileInputSelector);
    await fileInput.uploadFile(uploadFilePath);
    console.log(`File selected: ${uploadFilePath}`);
    
    // Wait for the file name to appear in the UI to confirm selection
    await page.waitForSelector('.badge.bg-success', { visible: true });
    console.log('File selection confirmed in UI.');

    // 4. Click the upload button
    const uploadButtonSelector = 'button.btn-primary:not([disabled])';
    await page.waitForSelector(uploadButtonSelector);
    await page.click(uploadButtonSelector);
    console.log('Upload button clicked.');

    // 5. Wait for results and assert
    console.log('Waiting for upload results or an error message...');
    try {
      await Promise.race([
        page.waitForSelector('.card-header h5:has-text("Upload Results")', { timeout: 15000 }),
        page.waitForSelector('.alert-danger', { timeout: 15000 })
      ]);

      const errorAlert = await page.$('.alert-danger');
      if (errorAlert) {
        const errorMessage = await page.evaluate(el => el.textContent, errorAlert);
        throw new Error(`Upload failed with error displayed on page: ${errorMessage}`);
      }

      console.log('Upload results card is visible.');
    } catch (e) {
      if (e.message.includes('timeout')) {
        throw new Error('Test timed out waiting for either upload results or an error alert.');
      } else {
        throw e; // Re-throw other errors (like the one from the error alert check)
      }
    }

    const successfulUploads = await page.$eval('.bg-success.bg-opacity-10 h2', el => el.textContent);
    const failedUploads = await page.$eval('.bg-danger.bg-opacity-10 h2', el => el.textContent);

    console.log(`Successful uploads: ${successfulUploads}`);
    console.log(`Failed uploads: ${failedUploads}`);

    if (parseInt(successfulUploads, 10) === 5 && parseInt(failedUploads, 10) === 0) {
      testStatus = 'passed';
      console.log('Test passed: All 5 users were uploaded successfully.');
    } else {
      console.error('Test failed: Upload counts do not match expected values.');
    }

  } catch (error) {
    console.error('An error occurred during the test:', error.message);
    testStatus = 'failed';
  } finally {
    const screenshotName = `bulk-upload-test-${testStatus}.png`;
    await page.screenshot({ path: path.join(screenshotsPath, screenshotName) });
    console.log(`Result: ${testStatus}`);
    console.log(`Screenshot saved to ${screenshotName}`);
    await browser.close();
    console.log('--- Bulk user upload test completed. ---');
  }
})();

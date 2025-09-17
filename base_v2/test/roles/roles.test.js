const puppeteer = require('puppeteer');
const { login } = require('../test-helpers');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const testDataPath = path.join(__dirname, 'roles_test_data.csv');
const screenshotsPath = path.join(__dirname, '..', 'screenshots');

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
  for (let i = 0; i < testData.length; i++) {
    let page = await browser.newPage();
    page = await login(page);
    const row = testData[i];
    const { action, roleName, roleDescription, permissions, newRoleDescription, expected_result } = row;
    const testIndex = i + 1;
    let testStatus = 'failed';

    console.log(`--- Running test case ${testIndex}: action='${action}', roleName='${roleName}' ---`);

    try {
      await page.goto('http://localhost:3000/roles', { waitUntil: 'networkidle2' });

      if (action === 'create') {
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'networkidle2' }),
          page.click('a[href="/roles/create"]'),
        ]);
        await page.waitForSelector('form');
        await page.type('input[name="name"]', roleName);
        await page.type('textarea[name="description"]', roleDescription);
        // Ensure permission checkboxes are loaded
        await page.waitForSelector('input[id^="permission-"]');

        // Click permission labels based on category and action text (e.g., 'user_view' -> category 'user', action 'view')
        const perms = permissions.split(',').map(s => s.trim()).filter(Boolean);
        for (const p of perms) {
          const [category] = p.split('_');
          const actionText = p.replace(category + '_', '').replace(/_/g, ' ');
          const clicked = await page.evaluate((cat, action) => {
            const headers = Array.from(document.querySelectorAll('h6.text-capitalize.mb-3'));
            const header = headers.find(h => (h.textContent || '').toLowerCase().startsWith(cat.toLowerCase()));
            let container = document;
            if (header) {
              const block = header.closest('div.mb-4');
              if (block) container = block;
            }
            const labels = Array.from(container.querySelectorAll('label'));
            const target = labels.find(l => (l.textContent || '').toLowerCase().includes(action.toLowerCase()));
            if (target) {
              target.scrollIntoView({ block: 'center', inline: 'center' });
              // Plain JS click without TypeScript casts
              if (typeof target.click === 'function') target.click();
              return true;
            }
            return false;
          }, category, actionText);
          if (!clicked) {
            console.error(`Checkbox for permission '${p}' not found within category '${category}'.`);
            throw new Error(`Checkbox for permission '${p}' not found.`);
          }
        }
        const submitButtonCreate = await page.waitForSelector('button[type="submit"]');
        await submitButtonCreate.click();
        await page.waitForSelector('.toast-body', { visible: true });
        const toastMessage = await page.$eval('.toast-body', el => el.textContent);
        if (toastMessage.includes('Role created successfully')) {
          testStatus = 'passed';
        }
      } else if (action === 'edit') {
        const roleRowXPath = `//td[contains(text(), "${roleName}")]/..`;
        await page.waitForSelector(`xpath/${roleRowXPath}`);
        const roleRow = await page.$(`xpath/${roleRowXPath}`);
        const editButton = await roleRow.$('a[href*="/edit"]');
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'networkidle2' }),
          editButton.click(),
        ]);

        await page.waitForSelector('form');
        const descriptionInput = await page.$('textarea[name="description"]');
        await descriptionInput.click({ clickCount: 3 }); // Select all text
        await descriptionInput.press('Backspace'); // Delete selected text
        await descriptionInput.type(newRoleDescription);
        const submitButtonEdit = await page.waitForSelector('button[type="submit"]');
        await submitButtonEdit.click();
        await page.waitForSelector('.toast-body', { visible: true });
        const toastMessage = await page.$eval('.toast-body', el => el.textContent);
        if (toastMessage.includes('Role updated successfully')) {
          testStatus = 'passed';
        }
      } else if (action === 'delete') {
        const roleRowXPath = `//td[contains(text(), "${roleName}")]/..`;
        await page.waitForSelector(`xpath/${roleRowXPath}`);
        const roleRow = await page.$(`xpath/${roleRowXPath}`);
        const deleteButton = await roleRow.$('button.btn-danger');
        await deleteButton.click(); // This click opens a modal, not a navigation
        
        await page.waitForSelector('.modal-dialog');
        const confirmDeleteButton = await page.waitForSelector('.modal-footer .btn-danger');
        await confirmDeleteButton.click();

        await page.waitForSelector('.toast-body', { visible: true });
        const toastMessage = await page.$eval('.toast-body', el => el.textContent);
        if (toastMessage.includes('Role deleted successfully')) {
          testStatus = 'passed';
        }
      }
    } catch (error) {
      console.error(`Test case ${testIndex} threw an error:`, error.message);
      testStatus = 'failed';
    } finally {
      const screenshotName = `roles-test-${testIndex}-${action}-${roleName.replace(/\s+/g, '-')}-${testStatus}.png`;
      await page.screenshot({ path: path.join(screenshotsPath, screenshotName) });
      console.log(`Result: ${testStatus}`);
      console.log(`Screenshot saved to ${screenshotName}`);
      await page.close();
    }
  }

  await browser.close();
  console.log('--- Role management tests completed. ---');
})();

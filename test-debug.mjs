import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext();
const page = await ctx.newPage();

const consoleMessages = [];
const errors = [];
page.on('console', msg => consoleMessages.push(`[${msg.type()}] ${msg.text()}`));
page.on('pageerror', err => errors.push(err.message));

console.log('Navigating...');
await page.goto('http://localhost:3000', { timeout: 30000 });
await page.waitForTimeout(8000);  // Longer wait for hydration

console.log('\n--- Console messages ---');
consoleMessages.forEach(m => console.log(m));
console.log('\n--- Page errors ---');
errors.forEach(e => console.log(e));

const forms = await page.$$('form');
const inputs = await page.$$('input');
const bodyText = (await page.textContent('body') || '').substring(0, 300);
console.log('\nForms:', forms.length, '| Inputs:', inputs.length);
console.log('Body text:', bodyText);

await page.screenshot({ path: 'shot-debug.png' });
console.log('Screenshot saved: shot-debug.png');

await browser.close();

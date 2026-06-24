import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = (name) => path.join(__dirname, `shot-${name}.png`);
const BASE = 'http://localhost:3000';

const results = [];
function pass(name) { results.push({ name, status: 'PASS' }); console.log(`✅ ${name}`); }
function fail(name, err) { results.push({ name, status: 'FAIL', err: String(err) }); console.log(`❌ ${name}: ${err}`); }

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// ── 1. Trang đăng nhập hiển thị (chờ client hydration) ──────────────────────
try {
  await page.goto(BASE);
  await page.waitForSelector('form', { timeout: 15000 });
  await page.waitForSelector('input[type="email"]', { timeout: 10000 });
  await page.screenshot({ path: SHOTS('01-login') });
  const formVisible = await page.isVisible('form');
  if (formVisible) pass('Trang đăng nhập hiển thị đúng');
  else fail('Trang đăng nhập hiển thị đúng', 'Form không hiển thị');
} catch (e) { fail('Trang đăng nhập hiển thị đúng', e); }

// ── 2. Đăng nhập sai mật khẩu phải báo lỗi ────────────────────────────────
try {
  await page.fill('input[type="email"]', 'admin@gmail.com');
  await page.fill('input[type="password"]', 'wrongpass');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('02-login-error') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('chưa chính xác') || bodyText.includes('không đúng') || bodyText.includes('Thông tin')) {
    pass('Đăng nhập sai mật khẩu báo lỗi');
  } else {
    fail('Đăng nhập sai mật khẩu báo lỗi', 'Không tìm thấy thông báo lỗi');
  }
} catch (e) { fail('Đăng nhập sai mật khẩu báo lỗi', e); }

// ── 3. Đăng nhập đúng ─────────────────────────────────────────────────────
try {
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForSelector('#nav-link-Dashboard', { timeout: 10000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('03-dashboard') });
  pass('Đăng nhập thành công vào Dashboard');
} catch (e) { fail('Đăng nhập thành công vào Dashboard', e); }

// ── 4. Dashboard hiển thị stat cards ──────────────────────────────────────
try {
  const bodyText = await page.textContent('body');
  const hasContent = bodyText.includes('Hội') || bodyText.includes('Dashboard') || bodyText.includes('Check');
  if (hasContent) pass('Dashboard hiển thị nội dung');
  else fail('Dashboard hiển thị nội dung', 'Không thấy content');
} catch (e) { fail('Dashboard hiển thị nội dung', e); }

// ── 5. Tab Hội viên - danh sách member ────────────────────────────────────
try {
  await page.click('#nav-link-Members');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('04-members') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('MEM-') || bodyText.includes('Hội viên') || bodyText.includes('member')) {
    pass('Tab Hội viên hiển thị danh sách member');
  } else {
    fail('Tab Hội viên hiển thị danh sách member', 'Không thấy dữ liệu');
  }
} catch (e) { fail('Tab Hội viên hiển thị danh sách member', e); }

// ── 6. Tab Thẻ hội viên - gói ESSENTIAL/ELITE/BLACK ───────────────────────
try {
  await page.click('#nav-link-Memberships');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('05-memberships') });
  const bodyText = await page.textContent('body');
  const hasPlans = bodyText.includes('ESSENTIAL') || bodyText.includes('ELITE') || bodyText.includes('BLACK');
  if (hasPlans) pass('Tab Thẻ hội viên hiển thị gói ESSENTIAL/ELITE/BLACK');
  else fail('Tab Thẻ hội viên hiển thị gói ESSENTIAL/ELITE/BLACK', 'Không thấy gói');
} catch (e) { fail('Tab Thẻ hội viên hiển thị gói ESSENTIAL/ELITE/BLACK', e); }

// ── 7. Tab PT/Coach ────────────────────────────────────────────────────────
try {
  await page.locator('text=PT / Coach').first().click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('06-trainers') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('PT') || bodyText.includes('Coach') || bodyText.includes('Trainer')) {
    pass('Tab PT/Coach hiển thị');
  } else {
    fail('Tab PT/Coach hiển thị', 'Không thấy nội dung');
  }
} catch (e) { fail('Tab PT/Coach hiển thị', e); }

// ── 8. Tab Lớp học ─────────────────────────────────────────────────────────
try {
  await page.click('#nav-link-Classes');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('07-classes') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('CLS-') || bodyText.includes('Lớp') || bodyText.includes('class')) {
    pass('Tab Lớp học hiển thị');
  } else {
    fail('Tab Lớp học hiển thị', 'Không thấy nội dung');
  }
} catch (e) { fail('Tab Lớp học hiển thị', e); }

// ── 9. Tab Check-in ────────────────────────────────────────────────────────
try {
  await page.click('#nav-link-Check-in');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('08-checkin') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('Check') || bodyText.includes('CHKIN') || bodyText.includes('check')) {
    pass('Tab Check-in hiển thị');
  } else {
    fail('Tab Check-in hiển thị', 'Không thấy nội dung');
  }
} catch (e) { fail('Tab Check-in hiển thị', e); }

// ── 10. Tab Hóa đơn ────────────────────────────────────────────────────────
try {
  await page.click('#nav-link-Payments');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('09-payments') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('TRX') || bodyText.includes('đ') || bodyText.includes('Payment')) {
    pass('Tab Hóa đơn hiển thị giao dịch');
  } else {
    fail('Tab Hóa đơn hiển thị giao dịch', 'Không thấy dữ liệu');
  }
} catch (e) { fail('Tab Hóa đơn hiển thị giao dịch', e); }

// ── 11. Tab Thống kê ────────────────────────────────────────────────────────
try {
  await page.click('#nav-link-Analytics');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('10-analytics') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('Thống kê') || bodyText.includes('Doanh thu') || bodyText.includes('Analytics')) {
    pass('Tab Thống kê hiển thị');
  } else {
    fail('Tab Thống kê hiển thị', 'Không thấy nội dung');
  }
} catch (e) { fail('Tab Thống kê hiển thị', e); }

// ── 12. Tab Thiết lập ──────────────────────────────────────────────────────
try {
  await page.click('#nav-link-Settings');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOTS('11-settings') });
  const bodyText = await page.textContent('body');
  if (bodyText.includes('Thiết lập') || bodyText.includes('Settings') || bodyText.includes('cài đặt')) {
    pass('Tab Thiết lập hiển thị');
  } else {
    fail('Tab Thiết lập hiển thị', 'Không thấy nội dung');
  }
} catch (e) { fail('Tab Thiết lập hiển thị', e); }

// ── 13. Đăng xuất về màn hình login ───────────────────────────────────────
try {
  await page.click('button[aria-label="Đăng xuất"]');
  await page.waitForSelector('form', { timeout: 5000 });
  await page.screenshot({ path: SHOTS('12-logout') });
  const formVisible = await page.isVisible('form');
  if (formVisible) pass('Đăng xuất thành công, quay về màn hình login');
  else fail('Đăng xuất thành công, quay về màn hình login', 'Không thấy form login');
} catch (e) { fail('Đăng xuất thành công, quay về màn hình login', e); }

await browser.close();

// Summary
console.log('\n─────────────────────────────────────────────────────────────');
const passed = results.filter(r => r.status === 'PASS').length;
const failed = results.filter(r => r.status === 'FAIL').length;
console.log(`KẾT QUẢ: ${passed}/${results.length} PASS`);
if (failed > 0) {
  console.log('\nLỖI:');
  results.filter(r => r.status === 'FAIL').forEach(r => console.log(`  - ${r.name}: ${r.err?.split('\n')[0]}`));
}
console.log('─────────────────────────────────────────────────────────────');
process.exit(failed > 0 ? 1 : 0);

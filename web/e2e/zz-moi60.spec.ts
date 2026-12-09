import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// Chụp riêng các mẫu mới (lên 60) của hộp đồ ăn + tem nhãn để ghép ảnh duyệt. Không chấm lỗi (QC chính đã chấm).
const OUT = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'moi60');
const FB = ['pizza-coral', 'bun-thit-nuong', 'lau-hop', 'sushi-box', 'dimsum', 'banh-ngot-tim', 'ga-ran-socola', 'burger-vang', 'com-ga-xoi-mo', 'banh-mi-coral', 'salad-tim', 'pizza-socola', 'tra-sua-vang', 'com-chay-sen', 'hai-san-bien', 'banh-cuon'];
const LB = ['liquor-tile', 'liquor-plum', 'cosmetic-retro', 'cosmetic-plum', 'fish-ocean', 'fish-retro', 'brew-tile', 'brew-mustard', 'nut-ocean', 'nut-enso', 'spice-cute', 'spice-mustard', 'honey-retro', 'honey-pattern', 'juice-ocean', 'juice-enso'];

test('chụp mẫu mới hộp đồ ăn', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb-${FB.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});

test('chụp mẫu mới tem nhãn', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/label');
  await page.getByTestId('lb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  for (const [i, id] of LB.entries()) {
    await page.locator(`[data-testid="lb-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(300);
    await page.getByTestId('lb-flat').screenshot({ path: path.join(OUT, `lb-${i + 1}.png`) });
  }
});

// đợt 2: khay ly, thùng giao hàng, túi đồ ăn — chụp mẫu id có tiền tố / danh sách mới
async function shoot(page: import('@playwright/test').Page, url: string, tplId: string, pick: (id: string) => boolean, view: string, prefix: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(url);
  await page.getByTestId(tplId).first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat');
  if (await flat.count()) await flat.first().click();
  const ids = (await page.getByTestId(tplId).evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(pick);
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="${tplId}"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId(view).first().screenshot({ path: path.join(OUT, `${prefix}-${i + 1}.png`) });
  }
}
const DBN = ['banh-cute', 'banh-badge-lav', 'banh-band-cocoa', 'banh-retro', 'traicay-band', 'traicay-speed', 'traicay-tile', 'traicay-cute', 'thuoc-speed', 'thuoc-enso', 'gas-badge', 'giatui-retro', 'pho-tile', 'hoa-band-lav', 'com-enso', 'taphoa-cute'];
test('chụp mẫu mới khay ly', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m60-'), 'cc-preview', 'cc'); });
const CVN = ['corner-coral', 'wave-mustard', 'footer-olive', 'thuphap-giayxanh', 'gachbong-tilemustard', 'retro-retroolive', 'kawaii-lavender', 'kawaii-peach', 'brutal-blime', 'kraft-kraftred'];
test('card visit 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardvisit', 'cv-tpl', (id) => CVN.includes(id), 'cv-front', 'cv76'); });
test('đồ bàn ăn 80', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tableware', 'tw-tpl', (id) => /-(pho-terra|tam-blue|lau-wine|cafe-ink|asia-jade|ff-green|zen-indigo|tile-mustard|retro-berry|sweet-peach)-/.test(id), 'tw-liner', 'tw80'); });
test('mái hiên 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/awning', 'aw-tpl', (id) => id.startsWith('m76-'), 'aw-front', 'aw76'); });
test('bảng chữ A 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m76-'), 'af-flat', 'af76'); });
test('hộp đèn 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m76-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx76-${++n}.png`) });
    }
  }
});
test('decal kính 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m76-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd76-${++n}.png`) });
    }
  }
});
test('tạp dề 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m76-'), 'ap-flat', 'ap76'); });
test('thẻ cào 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m76-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc76-${i + 1}.png`) });
  }
});
test('tem niêm phong 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m76-'), 'seal-preview', 'seal76'); });
const CON = ['cafe-tile-sq90-tilered', 'cafe-cute-r90-cutemint', 'cafe-retro-r100-mustard', 'cafe-pattern-bean-espresso', 'beer-brush-r100-inkpaper', 'beer-tile-sq100-ocean', 'beer-minimal-sq90-amber', 'milktea-retro-r90-retroteal', 'milktea-brush-leaf-matcha', 'milktea-badge-r100-coral', 'restaurant-retro-r100-retro', 'restaurant-cute-r90-pastel', 'restaurant-pattern-r90-red', 'restaurant-badge-leaf-lavender', 'opening-opening-leaf-red', 'opening-opening-cup-coral'];
test('lót ly 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CON.includes(id), 'co-preview-front', 'co76'); });
const M76 = (id: string) => id.startsWith('m76-');
test('carton 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', M76, 'ct-preview', 'ct76'); });
test('hộp khăn giấy 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', M76, 'tb-flat', 'tb76'); });
test('sổ hoá đơn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/receiptbook', 'rb-tpl', M76, 'rb-preview', 'rcpt76'); });
test('hộp cứng 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', M76, 'rb-top', 'rg76'); });
test('khăn ướt 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', M76, 'ww-front', 'ww76'); });
test('túi gạo 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', M76, 'rb-svg', 'rice76'); });
test('túi vải 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', M76, 'tt-flat', 'tt76'); });
test('thảm 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', M76, 'dm-preview', 'dm76'); });
test('nhãn dệt 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', M76, 'wl-flat', 'wl76'); });
const QSN = ['band-indigo', 'bold-rose', 'brush-rose', 'cafe-indigo', 'cute-indigo', 'minimal-red', 'pay-orange', 'retro-rose', 'split-rose', 'tile-indigo', 'band-dark', 'bold-dark'];
test('kệ QR 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => QSN.includes(id), 'qs-card', 'qs76'); });
test('cốc 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', M60, 'mug-wrap', 'mug60'); });
test('ly giữ nhiệt 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', M60, 'tb-flat', 'tb60'); });
test('túi rút 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', M60, 'ds-flat', 'ds60'); });
test('sổ ghi chú 76', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(M76);
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np76-${i + 1}.png`) });
  }
});
test('ống giấy 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', M76, 'tb-flat', 'tube76'); });
test('hộp quà 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', M76, 'fb-flat', 'fbx76'); });
test('cờ phướn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flag', 'fg-tpl', M76, 'fg-flat', 'fg76'); });
test('ô dù 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/umbrella', 'umb-tpl', M76, 'umb-flat', 'umb76'); });
const MGN = ['food-bubble-teal', 'repair-r80-retro70', 'taxi-r60-tileblue', 'spa-drop-lavender', 'kinder-r80-sky', 'realty-tall-lavender', 'food-card-retro70', 'repair-tall-inkpaper', 'taxi-card-teal', 'realty-tall-blue', 'food-card-candy', 'repair-card-milktea', 'taxi-card-blue', 'kinder-bubble-tileblue', 'realty-house-teal', 'food-cup-ocean'];
test('nam châm 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => MGN.includes(id), 'mg-preview', 'mg76'); });
test('chụp mẫu mới voucher tiệm 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(M76);
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc76-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ 76b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', M76, 'lb-flat', 'lb76b'); });
test('bảng hiệu nhỏ 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', M76, 'sb-preview', 'sb76'); });
test('giấy tiêu đề 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/stationery', 'sf-tpl', M76, 'sf-letter', 'sf76'); });
test('thiệp cảm ơn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', M76, 'pc-front', 'pcd76'); });
test('decal xe 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', M76, 'cd-preview', 'cd76'); });
test('áo thun 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', M76, 'ts-flat', 'ts76'); });
test('hộp trung thu 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', M76, 'mc-preview', 'mc76'); });
const FLN = ['grand-rose', 'sale-clay', 'service-clay', 'service-mustard', 'menu-lavender', 'menu-indigo', 'hiring-dark', 'hiring-candy', 'swiss-clay', 'swiss-mint', 'retro-lavender', 'retro-mint', 'brutal-dark', 'brutal-clay', 'course-red', 'course-coral'];
test('tờ rơi 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flyer', 'fl-tpl', (id) => FLN.includes(id), 'fl-front', 'fl92'); });
test('menu cuốn 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', M76, 'mb-flat', 'mb60'); });
test('bảng tên 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nametag', 'nt-tpl', M76, 'nt-preview', 'nt60'); });
const ENVN = ['letter-band-red', 'lixi-mai-kem', 'letter-bar-red', 'lixi-sun-navy', 'letter-minimal-teal', 'lixi-bold-hong', 'letter-pattern-kraft', 'lixi-phuc-kem', 'letter-minimal-red', 'lixi-quyt-giay', 'letter-pattern-navy', 'lixi-mai-den', 'letter-band-kraft', 'lixi-quyt-hong', 'letter-bar-black', 'lixi-thuphap-tham'];
test('phong bì 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/envelope');
  await page.getByTestId('env-tpl').first().waitFor({ timeout: 90_000 });
  let n = 0;
  const kinds = page.getByTestId('env-kind');
  for (let k = 0; k < await kinds.count(); k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('env-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => ENVN.includes(id));
    for (const id of ids) {
      await page.locator(`[data-testid="env-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('env-dieline').screenshot({ path: path.join(OUT, `env76-${++n}.png`) });
    }
  }
});
const BNN = ['birthday-teal-baloo', 'grand-purple-playfair', 'hiring-mustard-montserrat', 'promo-indigo-oswald', 'wedding-tileblue-playfair', 'welcome-ivory-playfair', 'yep-orange-playfair', 'birthday-navy-baloo', 'grand-orange-playfair', 'hiring-coral-montserrat', 'promo-tileblue-oswald', 'wedding-navy-playfair', 'welcome-purple-playfair', 'yep-teal-playfair', 'birthday-black-baloo', 'grand-ocean-playfair'];
test('băng rôn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/banner', 'bn-tpl', (id) => BNN.includes(id), 'bn-preview', 'bn76'); });
const STDN = ['promo-forest', 'grand-indigo', 'service-dark', 'event-mint', 'badge-teal', 'frame-mint', 'diagonal-purple', 'thuphap-coral', 'tile-purple', 'retro-forest', 'cute-dark'];
test('standee 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/standee', 'st-tpl', (id) => STDN.includes(id), 'st-preview', 'std76'); });
test('ruy băng 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', M76, 'rb-flat', 'rib76'); });
const BDN = ['bold-orange', 'brush-indigo', 'cute-indigo', 'geo-purple', 'header-purple', 'hero-orange', 'minimal-red', 'retro-purple', 'side-teal', 'tile-indigo', 'wave-forest', 'bold-indigo', 'brush-purple', 'cute-navy', 'geo-red', 'header-indigo'];
test('thẻ nhân viên 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/badge', 'bd-tpl', (id) => BDN.includes(id), 'bd-front', 'bd60'); });
const PINN = ['brush-blue', 'cafe-orange', 'campaign-grad', 'club-teal', 'cute-red', 'event-gold', 'grad-teal', 'name-tet', 'photo-black', 'retro-tile', 'tet-sunny', 'tile-red', 'brush-sunny', 'cafe-retro', 'campaign-blue', 'club-gold'];
test('huy hiệu 60', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pin', 'pin-tpl', (id) => PINN.includes(id), 'pin-preview', 'pin60'); });
const CALN = ['brush-navy', 'classic-jade', 'minimal-noir', 'retro-plum', 'split-mono', 'tile-navy', 'top-mono', 'brush-plum', 'classic-plum', 'minimal-white', 'retro-noir', 'split-lotus'];
test('lịch bàn 36', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/calendar', 'cal-tpl', (id) => CALN.includes(id), 'cal-view', 'cal36'); });
test('nhãn chai lọ 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m92-'), 'lb-flat', 'lb92'); });
test('menu treo 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m92-'), 'mbd-board', 'mbd92'); });
test('ly giấy 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m92-'), 'cup-art', 'cup92'); });
test('bảng để bàn 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m92-'), 'tt-faces', 'tt92'); });
test('túi nilon 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m92-'), 'pb-flat', 'pb92'); });
test('chụp mẫu mới tag treo 92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m92-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht92-${++n}.png`) });
    }
  }
});
test('thùng giao 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m92-'), 'db-preview', 'db92'); });
test('băng keo 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m92-'), 'tp-flat', 'tp92'); });
test('khay ly 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m92-'), 'cc-preview', 'cc92'); });
test('túi zip 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m76-'), 'pc-front', 'pc76'); });
test('hộp trung thu sửa', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => /drum-retro70|palace-retro70|rabbit-inkpaper/.test(id), 'mc-preview', 'mcfix'); });
test('nón 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', M76, 'cap-flat', 'cap76'); });
test('bút 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pen', 'pen-tpl', M76, 'pen-flat', 'pen76'); });
test('nón bảo hiểm 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/helmet', 'hm-tpl', M76, 'hm-flat', 'hm76'); });
test('đồng hồ 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/clock', 'ck-tpl', M76, 'ck-preview', 'ck76'); });
test('nón lá 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nonla', 'nl-tpl', M76, 'nl-preview', 'nl76'); });
test('kẹp sách 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/bookmark', 'bm-tpl', M76, 'bm-flat', 'bm76'); });
test('cốc 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', M76, 'mug-wrap', 'mug76'); });
test('ly giữ nhiệt 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', M76, 'tb-flat', 'tb76'); });
test('túi rút 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', M76, 'ds-flat', 'ds76'); });
test('menu cuốn 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m92-'), 'mb-flat', 'mb92'); });
test('bảng tên 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nametag', 'nt-tpl', (id) => id.startsWith('m92-'), 'nt-preview', 'nt92'); });
const PIN92 = ['cute-tile', 'photo-green', 'photo-tile', 'event-blue', 'tet-orange', 'tile-pink', 'retro-black', 'retro-candy', 'event-retro', 'name-inkpaper', 'brush-green', 'tet-kraft', 'name-navy', 'brush-navy', 'cute-inkpaper', 'club-pink'];
test('huy hiệu 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pin', 'pin-tpl', (id) => PIN92.includes(id), 'pin-preview', 'pin92'); });
const BD92 = ['brush-orange', 'cute-dark', 'bold-teal', 'retro-forest', 'wave-orange', 'hero-indigo', 'minimal-purple', 'wave-dark', 'hero-dark', 'geo-navy', 'minimal-forest', 'retro-indigo', 'side-dark', 'geo-forest', 'side-purple', 'tile-forest'];
test('thẻ nhân viên 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/badge', 'bd-tpl', (id) => BD92.includes(id), 'bd-front', 'bd92'); });
test('đồng hồ 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/clock', 'ck-tpl', (id) => id.startsWith('m92-'), 'ck-preview', 'ck92'); });
test('nón lá 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nonla', 'nl-tpl', (id) => id.startsWith('m92-'), 'nl-preview', 'nl92'); });
test('nón bảo hiểm 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/helmet', 'hm-tpl', (id) => id.startsWith('m92-'), 'hm-flat', 'hm92'); });
test('tạp dề 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m92-'), 'ap-flat', 'ap92'); });
const QS92 = ['band-purple', 'minimal-forest', 'pay-clay', 'cafe-teal', 'band-mint', 'band-coral', 'pay-lavender', 'pay-mustard', 'retro-navy', 'cafe-red', 'minimal-orange', 'split-dark', 'pay-indigo', 'pay-rose', 'tile-rose', 'brush-indigo'];
test('kệ QR 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => QS92.includes(id), 'qs-card', 'qs92'); });
test('kẹp sách 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/bookmark', 'bm-tpl', (id) => id.startsWith('m92-'), 'bm-flat', 'bm92'); });
test('túi vải 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m92-'), 'tt-flat', 'tt92'); });
test('nhãn dệt 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m92-'), 'wl-flat', 'wl92'); });
test('thảm 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m92-'), 'dm-preview', 'dm92'); });
test('tem niêm phong 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m92-'), 'seal-preview', 'se92'); });
const CO92 = ['milktea-badge-r90-navy', 'milktea-minimal-leaf-mustard', 'restaurant-minimal-sq100-matcha', 'milktea-pattern-r90-espresso', 'cafe-minimal-bean-mustard', 'milktea-badge-r100-navy', 'beer-stamp-r100-red', 'cafe-pattern-bean-teal', 'milktea-stamp-r90-navy', 'cafe-minimal-r90-espresso', 'cafe-minimal-bean-navy', 'restaurant-pattern-sq100-red', 'cafe-badge-bean-ocean', 'milktea-pattern-r90-amber', 'beer-badge-sq100-mustard', 'cafe-minimal-bean-red'];
test('lót ly 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO92.includes(id), 'co-preview-front', 'co92'); });
test('thẻ cào 92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m92-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc92-${i + 1}.png`) });
  }
});
test('carton 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m92-'), 'ct-preview', 'ct92'); });
test('hộp khăn giấy 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m92-'), 'tb-flat', 'tbx92'); });
test('khăn ướt 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m92-'), 'ww-front', 'ww92'); });
test('túi gạo 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m92-'), 'rb-preview', 'ric92'); });
test('hộp cứng 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m92-'), 'rb-top', 'rgd92'); });
test('sổ ghi chú 92', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m92-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np92-${i + 1}.png`) });
  }
});
test('ống giấy 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m92-'), 'tb-flat', 'tube92'); });
test('cờ phướn 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flag', 'fg-tpl', (id) => id.startsWith('m92-'), 'fg-flat', 'fg92'); });
test('ô dù 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/umbrella', 'umb-tpl', (id) => id.startsWith('m92-'), 'umb-flat', 'umb92'); });
test('ống giấy 92 sửa', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => ['m92-tet-citrus-6','m92-enso-mustard-14'].includes(id), 'tb-flat', 'tubefix'); });
test('cốc 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m92-'), 'mug-wrap', 'mug92'); });
test('ly giữ nhiệt 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m92-'), 'tb-flat', 'tb92'); });
test('giấy tiêu đề 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/stationery', 'sf-tpl', (id) => id.startsWith('m92-'), 'sf-letter', 'sf92'); });
test('túi zip 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m92-'), 'pc-front', 'pc92'); });
test('túi rút 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m92-'), 'ds-flat', 'ds92'); });
test('nón bảo hiểm 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/helmet', 'hm-tpl', (id) => id.startsWith('m108-'), 'hm-flat', 'hm108'); });
test('đồng hồ 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/clock', 'ck-tpl', (id) => id.startsWith('m108-'), 'ck-preview', 'ck108'); });
test('nón lá 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nonla', 'nl-tpl', (id) => id.startsWith('m108-'), 'nl-preview', 'nl108'); });
const PIN108 = ['campaign-teal', 'campaign-gold', 'event-orange', 'name-teal', 'name-gold', 'cafe-red', 'campaign-black', 'photo-sunny', 'club-sunny', 'photo-blue', 'cafe-pink', 'photo-red', 'campaign-red', 'photo-orange', 'club-blue', 'event-sunny'];
test('huy hiệu 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pin', 'pin-tpl', (id) => PIN108.includes(id), 'pin-preview', 'pin108'); });
test('bảng tên 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/nametag', 'nt-tpl', (id) => id.startsWith('m108-'), 'nt-preview', 'nt108'); });
test('túi vải 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m108-'), 'tt-flat', 'tt108'); });
test('nhãn dệt 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m108-'), 'wl-flat', 'wl108'); });
const QS108 = ['split-mustard', 'cafe-coral', 'minimal-indigo', 'cafe-lavender', 'split-mint', 'bold-indigo', 'cafe-purple', 'split-forest', 'bold-clay', 'band-rose', 'split-orange', 'bold-lavender', 'minimal-coral', 'minimal-mint', 'bold-mustard'];
test('kệ QR 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => QS108.includes(id), 'qs-card', 'qs108'); });
test('thảm 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m108-'), 'dm-preview', 'dm108'); });
test('carton 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m108-'), 'ct-preview', 'ct108'); });
test('khăn ướt 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m108-'), 'ww-front', 'ww108'); });
test('túi gạo 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m108-'), 'rb-preview', 'ric108'); });
test('tem niêm phong 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m108-'), 'seal-preview', 'se108'); });
test('hộp cứng 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m108-'), 'rb-top', 'rgd108'); });
test('cờ phướn 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flag', 'fg-tpl', (id) => id.startsWith('m108-'), 'fg-flat', 'fg108'); });
test('ô dù 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/umbrella', 'umb-tpl', (id) => id.startsWith('m108-'), 'umb-flat', 'umb108'); });
test('sổ ghi chú 108', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m108-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np108-${i + 1}.png`) });
  }
});
test('ống giấy 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m108-'), 'tb-flat', 'tube108'); });
test('giấy tiêu đề 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/stationery', 'sf-tpl', (id) => id.startsWith('m108-'), 'sf-letter', 'sf108'); });
test('cốc 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m108-'), 'mug-wrap', 'mug108'); });
test('ly giữ nhiệt 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m108-'), 'tb-flat', 'tb108'); });
test('kẹp sách 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/bookmark', 'bm-tpl', (id) => id.startsWith('m108-'), 'bm-flat', 'bm108'); });
test('thẻ cào 108', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m108-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc108-${i + 1}.png`) });
  }
});
test('tạp dề 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m108-'), 'ap-flat', 'ap108'); });
test('túi rút 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m108-'), 'ds-flat', 'ds108'); });
test('sổ hoá đơn 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/receiptbook', 'rb-tpl', (id) => id.startsWith('m108-'), 'rb-preview', 'rb108'); });
test('ly giấy 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m108-'), 'cup-art', 'cup108'); });
test('túi nilon 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m108-'), 'pb-flat', 'pb108'); });
test('thùng giao 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m108-'), 'db-preview', 'db108'); });
test('băng keo 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m108-'), 'tp-flat', 'tp108'); });
test('túi zip 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m108-'), 'pc-front', 'pc108'); });
test('chụp mẫu mới tag treo 108', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m108-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht108-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m108-'), 'lb-flat', 'lb108'); });
test('menu treo 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m108-'), 'mbd-board', 'mbd108'); });
test('bảng để bàn 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m108-'), 'tt-faces', 'tt108'); });
test('khay ly 108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m108-'), 'cc-preview', 'cc108'); });
test('mái hiên 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/awning', 'aw-tpl', (id) => id.startsWith('m92-'), 'aw-front', 'aw92m'); });
test('bảng chữ A 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m92-'), 'af-flat', 'af92m'); });
test('túi đồ ăn 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/foodbag', 'fbg-tpl', (id) => id.startsWith('m92-'), 'fbg-face', 'fbg92m'); });
test('chụp mẫu mới tem kệ 92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m92-'), 'st-preview', 'st92m'); });
test('hộp đèn 76 m92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m92-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx92m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm 76 m92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m92-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc92m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới hộp bánh m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m92-'), 'cb-flat', 'cb92m'); });
test('chụp mẫu mới giấy gói m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m92-'), 'gw-flat', 'gw92m'); });
test('ruy băng m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m92-'), 'rb-flat', 'rib92m'); });
test('decal xe m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m92-'), 'cd-preview', 'cd92m'); });
test('áo thun m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m92-'), 'ts-flat', 'ts92m'); });
test('hộp quà m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m92-'), 'fb-flat', 'fbx92m'); });
test('nón m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m92-'), 'cap-flat', 'cap92m'); });
test('thiệp cảm ơn m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m92-'), 'pc-front', 'pcd92m'); });
test('decal kính 76 m92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m92-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd92m-${++n}.png`) });
    }
  }
});
const FB92M = ['m92-pizza-socola-tileblue-1', 'm92-pizza-noir-ocean-2', 'm92-pizza-coral-navy-3', 'm92-pizza-mustard-tileblue-4', 'm92-ga-ran-vang-inkpaper-5', 'm92-ga-ran-socola-black-red-6', 'm92-lau-hop-coral-7', 'm92-pizza-coral-inkpaper-8', 'm92-lau-hop-pastel-9', 'm92-lau-hop-candy-10', 'm92-eat-clean-fresh-11', 'm92-pizza-noir-retro70-12', 'm92-pizza-noir-black-red-13', 'm92-ga-ran-socola-matcha-14', 'm92-pizza-coral-pastel-15', 'm92-pizza-noir-kraft-red-16'];
test('chụp mẫu mới hộp đồ ăn m92', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB92M);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb92m-${FB92M.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});
test('bút m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pen', 'pen-tpl', (id) => id.startsWith('m92-'), 'pen-flat', 'pen92m'); });
test('hộp trung thu m92', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => id.startsWith('m92-'), 'mc-preview', 'mc92m'); });
test('menu cuốn m108', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m108-'), 'mb-flat', 'mb108'); });
test('khay ly 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m76-'), 'cc-preview', 'cc76'); });
test('chụp mẫu mới thùng giao hàng', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => DBN.includes(id), 'db-preview', 'db'); });
test('thùng giao 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m76-'), 'db-preview', 'db76'); });
test('chụp mẫu mới túi đồ ăn', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/foodbag', 'fbg-tpl', (id) => id.startsWith('m60-'), 'fbg-face', 'fbg'); });
test('túi đồ ăn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/foodbag', 'fbg-tpl', (id) => id.startsWith('m76-'), 'fbg-face', 'fbg76'); });

test('chụp thiệp cưới có ảnh', async ({ page }) => {
  test.setTimeout(180_000);
  const out = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'moi60');
  fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 2400 });
  await page.goto('/studio/cards');
  await expect(page.getByTestId('card-tpl').first()).toBeVisible({ timeout: 90_000 });
  await page.getByRole('button', { name: 'Có ảnh', exact: true }).click();
  await page.waitForTimeout(4000);
  const tpls = page.getByTestId('card-tpl');
  const n = await tpls.count();
  expect(n).toBeGreaterThanOrEqual(12);
  const imgs = await page.locator('[data-testid="card-tpl"] image[data-card-photo]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('href')))]);
  expect(imgs.length, `số hình khác nhau: ${imgs.join(',')}`).toBeGreaterThanOrEqual(8);
  await tpls.first().locator('xpath=..').screenshot({ path: path.join(out, 'thiep-co-anh.png') });
  await page.getByTestId('tab-flat').click();
  await tpls.nth(2).click();
  await page.waitForTimeout(1500);
  await page.getByTestId('card-preview').screenshot({ path: path.join(out, 'thiep-co-anh-chon.png') });
});

test('chụp thiệp có hình đôi (mỗi thiệp 1 hình)', async ({ page }) => {
  test.setTimeout(180_000);
  const out = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'moi60');
  fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 2400 });
  await page.goto('/studio/cards');
  await expect(page.getByTestId('card-tpl').first()).toBeVisible({ timeout: 90_000 });
  await page.getByRole('button', { name: 'Có hình đôi', exact: true }).click();
  await page.waitForTimeout(5000);
  const tpls = page.getByTestId('card-tpl');
  expect(await tpls.count()).toBe(44);
  await tpls.first().locator('xpath=..').screenshot({ path: path.join(out, 'thiep-hinh-doi.png') });
});

// đợt 3: hộp cứng, carton, hộp khăn giấy (m60-*)
const M60 = (id: string) => id.startsWith('m60-');
test('chụp mẫu mới hộp cứng', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', M60, 'rb-top', 'rb'); });
test('chụp mẫu mới carton', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', M60, 'ct-preview', 'ct'); });
test('chụp mẫu mới hộp khăn giấy', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', M60, 'tb-flat', 'tb'); });
test('chụp mẫu mới khăn ướt', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', M60, 'ww-front', 'ww'); });
test('chụp mẫu mới túi gạo', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', M60, 'rb-preview', 'rice'); });
test('chụp mẫu mới hộp trung thu', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', M60, 'mc-preview', 'mc'); });
test('chụp mẫu mới sổ hoá đơn', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/receiptbook', 'rb-tpl', M60, 'rb-preview', 'rcpt'); });
// đợt 5: băng rôn, mái hiên, hộp đèn, bảng chữ A
test('chụp mẫu mới băng rôn', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/banner', 'bn-tpl', (id) => /-(mint|coral|ocean|mustard)-/.test(id), 'bn-preview', 'bn'); });
test('chụp mẫu mới mái hiên', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/awning', 'aw-tpl', M60, 'aw-front', 'aw'); });
test('chụp mẫu mới bảng chữ A', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', M60, 'af-front', 'af'); });
test('chụp mẫu mới hộp đèn', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(M60);
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx-${++n}.png`) });
    }
  }
});
// đợt 6: brochure, decal xe, hộp quà, cờ phướn
const NEWPAL = (id: string) => /-(mint|coral|lavender|mustard)$/.test(id);
test('chụp mẫu mới brochure', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/brochure', 'br-tpl', NEWPAL, 'br-outside', 'br'); });
test('chụp mẫu mới decal xe', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', M60, 'cd-preview', 'cd'); });
test('chụp mẫu mới hộp quà', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', M60, 'fb-faces', 'fbx'); });
test('chụp mẫu mới cờ phướn', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flag', 'fg-tpl', M60, 'fg-flat', 'fg'); });
// đợt 7: lót ly, thảm, tạp dề
test('chụp mẫu mới lót ly', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => /-(coral|ocean|lavender|mustard)$/.test(id), 'co-preview-front', 'co'); });
test('chụp mẫu mới thảm', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', M60, 'dm-preview', 'dm'); });
test('chụp mẫu mới tạp dề', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', M60, 'ap-flat', 'ap'); });
test('chụp mẫu mới bảng chữ A (lại)', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', M60, 'af-front', 'af'); });
// đợt 8 (đồ buôn bán): tem niêm phong, nhãn dệt, thẻ cào
const SEALNEW = (id: string) => /-(green|gold|wine|slate)$/.test(id);
test('chụp mẫu mới tem niêm phong', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', SEALNEW, 'seal-preview', 'seal'); });
test('chụp mẫu mới nhãn dệt', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', M60, 'wl-flat', 'wl'); });
test('chụp mẫu mới thẻ cào', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(M60);
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc-${i + 1}.png`) });
  }
});
// đợt 9: ống giấy, decal kính
test('chụp mẫu mới ống giấy', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', M60, 'tb-flat', 'tube'); });
test('chụp mẫu mới decal kính', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter(M60);
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd-${++n}.png`) });
    }
  }
});
// đợt 10: standee
test('chụp mẫu mới standee', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/standee', 'st-tpl', (id) => /-(mint|coral|mustard|lavender)$/.test(id), 'st-preview', 'stand'); });
test('chụp mẫu mới ruy băng', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', M60, 'rb-flat', 'rib'); });
test('chụp mẫu mới nhãn dệt (lại)', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', M60, 'wl-flat', 'wl'); });
// đợt 11: ô dù, nam châm, thiệp cảm ơn
test('chụp mẫu mới ô dù', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/umbrella', 'umb-tpl', M60, 'umb-flat', 'umb'); });
test('chụp mẫu mới nam châm', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => /-(coral|mustard|lavender|ocean)$/.test(id), 'mg-preview', 'mg'); });
test('chụp mẫu mới thiệp cảm ơn', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', M60, 'pc-front', 'pc'); });
// đợt 12: hộp bao bì (thumbnail = render thật của mẫu)
const PKGN76 = ['enso-tetred', 'enso-choco', 'tile-navy', 'tile-teal', 'retro-choco', 'cute-mustard', 'stamp-forest', 'botanic-cream', 'stripe-tetred', 'line-navy', 'seal-ocean', 'wave-navy', 'gingham-forest', 'confetti-teal', 'diagonal-forest', 'arch-teal'];
const PKGN = ['tile-mustard', 'tile-forest', 'retro-coral', 'retro-teal', 'cute-sky', 'cute-lavender', 'stamp-tetred', 'botanic-blush', 'stripe-navy', 'stripe-candy', 'line-kraft', 'seal-forest', 'wave-teal', 'gingham-tetred', 'diagonal-black', 'arch-forest'];
test('chụp mẫu mới hộp bao bì', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/packaging');
  await page.getByTestId('pkg-tpl').first().waitFor({ timeout: 90_000 });
  for (const [i, k] of PKGN.entries()) {
    const b = page.locator(`[data-testid="pkg-tpl"][data-mau="st-box-${k}"]`);
    await b.scrollIntoViewIfNeeded(); await expect(b.locator('img')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(300);
    await b.screenshot({ path: path.join(OUT, `pkg-${i + 1}.png`) });
  }
});
test('chụp mẫu mới hộp bao bì 76', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/packaging');
  await page.getByTestId('pkg-tpl').first().waitFor({ timeout: 90_000 });
  for (const [i, k] of PKGN76.entries()) {
    const b = page.locator(`[data-testid="pkg-tpl"][data-mau="st-box-${k}"]`);
    await b.scrollIntoViewIfNeeded(); await expect(b.locator('img')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(300);
    await b.screenshot({ path: path.join(OUT, `pkg76-${i + 1}.png`) });
  }
});
test('chụp mẫu mới bảng hiệu nhỏ', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', M60, 'sb-preview', 'sb'); });
test('chụp mẫu mới mũ', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', M60, 'cap-flat', 'cap'); });
test('chụp mẫu mới bảng hiệu', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signage', 'sign-tpl', M60, 'sign-preview', 'sg'); });
const VCN = ['trasua', 'quanan', 'm60-c-cafe-forest', 'm60-l-banh-coral', 'm60-l-toc-rose', 'm60-c-thoitrang-navy'];
test('chụp mẫu mới voucher tiệm', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => VCN.some((k) => id.includes(k)));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vct-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới nhãn chai lọ 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', M60, 'lb-flat', 'lb76'); });
test('chụp mẫu mới ly 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m76-'), 'cup-art', 'cup76'); });
test('chụp mẫu mới túi nilon 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m76-'), 'pb-flat', 'pb76'); });
const MBD76 = Array.from({ length: 16 }, (_, i) => `t${61 + i}`);
test('chụp mẫu mới menu treo 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => MBD76.includes(id), 'mbd-board', 'mbd76'); });
const FL76 = ['grand-mustard', 'grand-forest', 'grand-coral', 'grand-mint', 'sale-teal', 'sale-forest', 'sale-navy', 'sale-lavender', 'menu-navy', 'menu-teal', 'menu-candy', 'service-coral', 'service-forest', 'retro-coral', 'retro-forest', 'retro-candy'];
test('chụp mẫu mới tờ rơi 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/flyer', 'fl-tpl', (id) => FL76.includes(id), 'fl-front', 'fl76'); });
test('chụp mẫu mới băng keo 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m76-'), 'tp-flat', 'tp76'); });
test('chụp mẫu mới tag treo 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m76-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht76-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới bảng để bàn 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m76-'), 'tt-faces', 'tt76'); });
test('chụp mẫu mới tem kệ 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m76-'), 'st-preview', 'st76'); });
const PC76 = ['coffee-label-kraft', 'coffee-band-forest', 'nuts-band-forest', 'nuts-split-berry', 'tea-pattern-kraft', 'tea-split-matcha', 'candy-pattern-rose', 'candy-band-candy', 'cosmetic-band-navy', 'cosmetic-minimal-kraft', 'pet-split-forest', 'pet-pattern-sunny', 'coffee-split-inkpaper', 'nuts-minimal-kraft', 'tea-minimal-navy', 'candy-minimal-tangerine'];
test('chụp mẫu mới túi zip 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => PC76.includes(id), 'pc-front', 'pc76'); });

const FB76 = ['m76-hu-tieu', 'm76-bun-bo', 'm76-com-chay', 'm76-ga-nuong', 'm76-banh-mi-heo-quay', 'm76-xoi', 'm76-com-ga-xoi-mo', 'm76-mi-y', 'm76-ga-ran-tim', 'm76-trasua-coral', 'm76-com-nieu', 'm76-banh-cuon', 'm76-pizza-mustard', 'm76-burger-choco', 'm76-salad-ocean', 'm76-com-vp-navy'];
test('chụp mẫu mới hộp đồ ăn 76', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB76);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb76-${FB76.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});
test('chụp mẫu mới hộp bánh 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m76-'), 'cb-flat', 'cb76'); });
test('chụp mẫu mới giấy gói 76', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m76-'), 'gw-flat', 'gw76'); });

test('bảng chữ A 92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m108-'), 'af-flat', 'af108m'); });
test('túi đồ ăn 92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/foodbag', 'fbg-tpl', (id) => id.startsWith('m108-'), 'fbg-face', 'fbg108m'); });
test('chụp mẫu mới tem kệ 92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m108-'), 'st-preview', 'st108m'); });
test('hộp đèn 76 m92 m108b', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m108-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx108m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm 76 m92 m108b', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m108-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc108m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới hộp bánh m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m108-'), 'cb-flat', 'cb108m'); });
test('chụp mẫu mới giấy gói m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m108-'), 'gw-flat', 'gw108m'); });
test('ruy băng m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m108-'), 'rb-flat', 'rib108m'); });
test('decal xe m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m108-'), 'cd-preview', 'cd108m'); });
test('áo thun m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m108-'), 'ts-flat', 'ts108m'); });
test('hộp quà m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m108-'), 'fb-flat', 'fbx108m'); });
test('nón m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m108-'), 'cap-flat', 'cap108m'); });
test('thiệp cảm ơn m92 m108b', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m108-'), 'pc-front', 'pcd108m'); });
test('decal kính 76 m92 m108b', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m108-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd108m-${++n}.png`) });
    }
  }
});
test('hộp khăn giấy m108x', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m108-'), 'tb-flat', 'tb108x'); });
test('bảng hiệu nhỏ m92x', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', (id) => id.startsWith('m92-'), 'sb-preview', 'sb92x'); });

const ENV92 = ['lixi-thuphap-hong', 'lixi-wave-tham', 'lixi-bold-kem', 'lixi-bunting-giay', 'lixi-wave-kem', 'lixi-bunting-hong', 'lixi-frame-kem', 'lixi-caudoi-den', 'lixi-bold-tham', 'lixi-frame-navy', 'lixi-bunting-do', 'lixi-quyt-cam', 'lixi-phuc-hong', 'lixi-wave-ngoc', 'lixi-frame-tham', 'lixi-sun-den', 'lixi-bold-giay'];
test('phong bì m92x', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/envelope');
  await page.getByTestId('env-tpl').first().waitFor({ timeout: 90_000 });
  let n = 0;
  const kinds = page.getByTestId('env-kind');
  for (let k = 0; k < await kinds.count(); k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('env-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => ENV92.includes(id));
    for (const id of ids) {
      await page.locator(`[data-testid="env-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('env-dieline').screenshot({ path: path.join(OUT, `env92x-${++n}.png`) });
    }
  }
});
const MG92 = ['realty-tall-inkpaper', 'food-bubble-purple', 'repair-house-ocean', 'food-tall-tileblue', 'spa-r60-inkpaper', 'repair-r80-pink', 'food-r60-coral', 'taxi-tall-sky', 'spa-drop-mustard', 'taxi-tall-milktea', 'food-bubble-candy', 'spa-card-sky', 'food-tall-coral', 'spa-bubble-teal', 'food-tall-red', 'realty-house-mustard'];
test('nam châm m92x', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => MG92.includes(id), 'mg-preview', 'mg92x'); });

test('túi nilon  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m124-'), 'pb-flat', 'pb124'); });
test('thùng giao  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m124-'), 'db-preview', 'db124'); });
test('băng keo  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m124-'), 'tp-flat', 'tp124'); });
test('túi zip  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m124-'), 'pc-front', 'pc124'); });
test('chụp mẫu mới tag treo  m124', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m124-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht124-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m124-'), 'lb-flat', 'lb124'); });
test('menu treo  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m124-'), 'mbd-board', 'mbd124'); });
test('bảng để bàn  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m124-'), 'tt-faces', 'tt124'); });
test('khay ly  m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m124-'), 'cc-preview', 'cc124'); });

test('túi vải m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m124-'), 'tt-flat', 'tt124'); });
test('nhãn dệt m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m124-'), 'wl-flat', 'wl124'); });
test('thảm m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m124-'), 'dm-preview', 'dm124'); });
test('carton m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m124-'), 'ct-preview', 'ct124'); });
test('khăn ướt m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m124-'), 'ww-front', 'ww124'); });
test('túi gạo m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m124-'), 'rb-preview', 'ric124'); });
test('hộp cứng m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m124-'), 'rb-top', 'rgd124'); });
test('sổ ghi chú m124', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m124-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np124-${i + 1}.png`) });
  }
});
test('ống giấy m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m124-'), 'tb-flat', 'tube124'); });
test('cốc m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m124-'), 'mug-wrap', 'mug124'); });
test('ly giữ nhiệt m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m124-'), 'tb-flat', 'tb124'); });
test('thẻ cào m124', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m124-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc124-${i + 1}.png`) });
  }
});
test('tạp dề m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m124-'), 'ap-flat', 'ap124'); });
test('túi rút m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m124-'), 'ds-flat', 'ds124'); });
test('ly giấy m124', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m124-'), 'cup-art', 'cup124'); });

test('bảng chữ A 92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m124-'), 'af-flat', 'af124m'); });
test('chụp mẫu mới tem kệ 92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m124-'), 'st-preview', 'st124m'); });
test('hộp đèn 76 m92 m124c', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m124-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx124m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm 76 m92 m124c', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m124-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc124m-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới hộp bánh m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m124-'), 'cb-flat', 'cb124m'); });
test('chụp mẫu mới giấy gói m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m124-'), 'gw-flat', 'gw124m'); });
test('ruy băng m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m124-'), 'rb-flat', 'rib124m'); });
test('decal xe m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m124-'), 'cd-preview', 'cd124m'); });
test('áo thun m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m124-'), 'ts-flat', 'ts124m'); });
test('hộp quà m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m124-'), 'fb-flat', 'fbx124m'); });
test('nón m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m124-'), 'cap-flat', 'cap124m'); });
test('thiệp cảm ơn m92 m124c', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m124-'), 'pc-front', 'pcd124m'); });
test('decal kính 76 m92 m124c', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m124-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd124m-${++n}.png`) });
    }
  }
});

const FB108Y = ['m108-lau-hop-pastel-9-kraft-red-1', 'm108-pizza-noir-black-red-13-kraft-2', 'm108-eat-clean-fresh-11-cream-brown-3', 'm108-lau-hop-coral-7-olive-4', 'm108-ga-ran-socola-matcha-14-crimson-5', 'm108-pizza-socola-tileblue-1-inkpaper-6', 'm108-banh-mi-coral-crimson-7', 'm108-smash-burger-matcha-8', 'm108-pizza-coral-pastel-15-choco-9', 'm108-golden-spoon-olive-10', 'm108-eat-clean-fresh-11-ocean-11', 'm108-pizza-coral-inkpaper-8-lavender-12', 'm108-pizza-noir-black-red-13-candy-13', 'm108-ga-ran-vang-inkpaper-5-lavender-14', 'm108-ga-ran-vang-inkpaper-5-noir-15', 'm108-lau-hop-noir-16'];
test('chụp mẫu mới hộp đồ ăn m108y', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB108Y);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb108y-${FB108Y.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});
test('bút m108y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pen', 'pen-tpl', (id) => id.startsWith('m108-'), 'pen-flat', 'pen108y'); });
test('hộp trung thu m108y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => id.startsWith('m108-'), 'mc-preview', 'mc108y'); });
test('hộp khăn giấy m124y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m124-'), 'tb-flat', 'tb124y'); });
test('bảng hiệu nhỏ m108y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', (id) => id.startsWith('m108-'), 'sb-preview', 'sb108y'); });
test('menu cuốn m124y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m124-'), 'mb-flat', 'mb124y'); });
const CO108Y = ['opening-opening-leaf-pastel', 'cafe-retro-sq90-coral', 'opening-opening-sq90-retroteal', 'restaurant-pattern-r90-navy', 'cafe-tile-r100-coral', 'restaurant-cute-r90-teal', 'restaurant-minimal-leaf-retroteal', 'cafe-badge-sq90-stout', 'wedding-wedding-r90-navy', 'wedding-wedding-leaf-teal', 'milktea-minimal-leaf-espresso', 'milktea-badge-cup-teal', 'wedding-wedding-leaf-red', 'milktea-tile-r100-boba', 'opening-opening-cup-amber', 'restaurant-minimal-leaf-tile'];
test('lót ly m108y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO108Y.includes(id), 'co-preview-front', 'co108y'); });
const QS124Y = ['cute-red', 'tile-coral', 'tile-mustard', 'cute-coral', 'brush-teal', 'brush-purple', 'retro-coral', 'retro-forest', 'brush-navy', 'tile-lavender', 'cute-mint', 'cute-navy', 'cute-clay', 'brush-lavender', 'tile-dark', 'cute-dark'];
test('bảng QR m124y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => QS124Y.includes(id), 'qs-card', 'qs124y'); });
test('tem niêm phong m124y', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m124-'), 'seal-preview', 'se124y'); });

test('túi nilon  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m140-'), 'pb-flat', 'pb140'); });
test('thùng giao  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m140-'), 'db-preview', 'db140'); });
test('băng keo  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m140-'), 'tp-flat', 'tp140'); });
test('túi zip  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m140-'), 'pc-front', 'pc140'); });
test('chụp mẫu mới tag treo  m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m140-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht140-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m140-'), 'lb-flat', 'lb140'); });
test('menu treo  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m140-'), 'mbd-board', 'mbd140'); });
test('bảng để bàn  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m140-'), 'tt-faces', 'tt140'); });
test('khay ly  m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m140-'), 'cc-preview', 'cc140'); });

test('túi vải m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m140-'), 'tt-flat', 'tote140'); });
test('nhãn dệt m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m140-'), 'wl-flat', 'wl140'); });
test('thảm m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m140-'), 'dm-preview', 'dm140'); });
test('carton m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m140-'), 'ct-preview', 'ct140'); });
test('khăn ướt m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m140-'), 'ww-front', 'ww140'); });
test('túi gạo m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m140-'), 'rb-preview', 'ric140'); });
test('hộp cứng m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m140-'), 'rb-top', 'rgd140'); });
test('ống giấy m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m140-'), 'tb-flat', 'tube140'); });
test('cốc m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m140-'), 'mug-wrap', 'mug140'); });
test('ly giữ nhiệt m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m140-'), 'tb-flat', 'tb140'); });
test('túi rút m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m140-'), 'ds-flat', 'ds140'); });
test('ly giấy m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m140-'), 'cup-art', 'cup140'); });
test('bảng chữ A 92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m140-'), 'af-flat', 'af140'); });
test('chụp mẫu mới tem kệ 92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m140-'), 'st-preview', 'st140'); });
test('chụp mẫu mới hộp bánh m92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m140-'), 'cb-flat', 'cb140'); });
test('hộp quà m92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m140-'), 'fb-flat', 'fbx140'); });
test('thiệp cảm ơn m92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m140-'), 'pc-front', 'pcd140'); });

test('sổ ghi chú m140', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m140-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np140-${i + 1}.png`) });
  }
});
test('tạp dề m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m140-'), 'ap-flat', 'ap140'); });
test('decal xe m92 m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m140-'), 'cd-preview', 'cd140'); });
test('thẻ cào m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m140-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc140-${i + 1}.png`) });
  }
});
test('hộp đèn m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m140-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx140-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m140-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc140-${++n}.png`) });
    }
  }
});
test('decal kính m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m140-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd140-${++n}.png`) });
    }
  }
});
test('mái hiên m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/awning', 'aw-tpl', (id) => id.startsWith('m140-'), 'aw-front', 'aw140'); });
test('hộp khăn m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m140-'), 'tb-flat', 'tbx140'); });
test('bảng hiệu m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', (id) => id.startsWith('m140-'), 'sb-preview', 'sb140'); });

const MG140 = ['spa-r60-pizza', 'kinder-house-red', 'food-bubble-navy', 'food-cup-retro70', 'food-bubble-lavender', 'food-card-lavender', 'taxi-card-green', 'taxi-card-inkpaper', 'repair-r80-coral', 'taxi-card-ocean', 'spa-card-milktea', 'repair-card-navy', 'spa-drop-navy', 'food-r80-blue', 'repair-drop-mustard', 'repair-house-pizza'];
const ENV140 = ['lixi-quyt-reu', 'lixi-wave-hongpastel', 'lixi-sun-cam', 'lixi-frame-cam', 'lixi-arch-cam', 'lixi-wave-reu', 'lixi-fanfan-hongpastel', 'lixi-frame-giay', 'lixi-quyt-den', 'lixi-mai-reu', 'lixi-wave-trang', 'lixi-bold-ngoc', 'lixi-thuphap-cam', 'lixi-bold-hongpastel', 'lixi-caudoi-cam', 'lixi-quyt-ngoc'];
test('nam châm m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => MG140.includes(id), 'mg-preview', 'mg140'); });
test('phong bì m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/envelope');
  await page.getByTestId('env-tpl').first().waitFor({ timeout: 90_000 });
  let n = 0;
  const kinds = page.getByTestId('env-kind');
  for (let k = 0; k < await kinds.count(); k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('env-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => ENV140.includes(id));
    for (const id of ids) {
      await page.locator(`[data-testid="env-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('env-dieline').screenshot({ path: path.join(OUT, `env140-${++n}.png`) });
    }
  }
});
test('nón m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m140-'), 'cap-flat', 'cap140'); });
test('áo thun m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m140-'), 'ts-flat', 'ts140'); });
test('ruy băng m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m140-'), 'rb-flat', 'rib140'); });
test('bút m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pen', 'pen-tpl', (id) => id.startsWith('m140-'), 'pen-flat', 'pen140'); });
test('giấy gói m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m140-'), 'gw-flat', 'gw140'); });
test('hộp trung thu m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => id.startsWith('m140-'), 'mc-preview', 'mc140'); });
test('tem niêm phong m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m140-'), 'seal-preview', 'se140'); });
const CO140 = ['milktea-badge-r90-wedding', 'opening-opening-r100-retroteal', 'restaurant-pattern-r90-cutemint', 'cafe-badge-sq90-boba', 'cafe-minimal-bean-amber', 'milktea-badge-r100-retro', 'cafe-tile-r100-teal', 'restaurant-tile-sq90-amber', 'cafe-badge-bean-amber', 'milktea-badge-cup-matcha', 'restaurant-cute-r90-mustard', 'cafe-brush-r90-teal', 'cafe-tile-r100-ocean', 'cafe-badge-r90-mustard', 'cafe-tile-r100-espresso', 'cafe-minimal-bean-stout'];
test('lót ly m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO140.includes(id), 'co-preview-front', 'co140'); });
const FB140 = ['m140-smash-burger-matcha-8-lavender-1', 'm140-ga-ran-vang-inkpaper-5-lavender-14-kraft-red-2', 'm140-pizza-coral-pastel-15-crimson-3', 'm140-banh-mi-coral-crimson-7-olive-4', 'm140-ga-ran-socola-black-red-6-ocean-5', 'm140-ga-ran-socola-black-red-6-navy-6', 'm140-ga-ran-vang-inkpaper-5-lavender-14-retro70-7', 'm140-ga-ran-vang-inkpaper-5-noir-15-cream-brown-8', 'm140-pizza-socola-tileblue-1-black-red-9', 'm140-lau-hop-coral-7-olive-4-tileblue-10', 'm140-lau-hop-noir-16-choco-11', 'm140-pizza-mustard-tileblue-4-sunny-12', 'm140-eat-clean-fresh-11-ocean-11-tomato-13', 'm140-banh-mi-coral-crimson-7-matcha-14', 'm140-ga-ran-vang-inkpaper-5-lavender-14-fresh-15', 'm140-pizza-noir-black-red-13-kraft-2-matcha-16'];
test('chụp mẫu mới hộp đồ ăn m140', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB140);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb140-${FB140.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});
const QS140 = ['cute-mustard', 'cute-orange', 'brush-mint', 'brush-forest', 'tile-purple', 'retro-indigo', 'retro-mint', 'tile-clay', 'retro-purple', 'brush-mustard', 'tile-orange', 'retro-lavender', 'brush-orange', 'retro-clay'];
test('bảng QR m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => QS140.includes(id), 'qs-card', 'qs140'); });
test('menu cuốn m140', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m140-'), 'mb-flat', 'mb140'); });
test('túi nilon  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m156-'), 'pb-flat', 'pb156'); });
test('thùng giao  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m156-'), 'db-preview', 'db156'); });
test('băng keo  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m156-'), 'tp-flat', 'tp156'); });
test('túi zip  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m156-'), 'pc-front', 'pc156'); });
test('chụp mẫu mới tag treo  m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m156-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht156-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m156-'), 'lb-flat', 'lb156'); });
test('menu treo  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m156-'), 'mbd-board', 'mbd156'); });
test('bảng để bàn  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m156-'), 'tt-faces', 'tt156'); });
test('khay ly  m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m156-'), 'cc-preview', 'cc156'); });
test('túi vải m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m156-'), 'tt-flat', 'tote156'); });
test('carton m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m156-'), 'ct-preview', 'ct156'); });
test('khăn ướt m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m156-'), 'ww-front', 'ww156'); });
test('túi gạo m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m156-'), 'rb-preview', 'ric156'); });
test('hộp cứng m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m156-'), 'rb-top', 'rgd156'); });
test('ly giấy m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m156-'), 'cup-art', 'cup156'); });
test('hộp khăn m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m156-'), 'tb-flat', 'tbx156'); });
test('nhãn dệt m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m156-'), 'wl-flat', 'wl156'); });
test('thảm m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m156-'), 'dm-preview', 'dm156'); });
test('ống giấy m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m156-'), 'tb-flat', 'tube156'); });
test('cốc m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m156-'), 'mug-wrap', 'mug156'); });
test('túi rút m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m156-'), 'ds-flat', 'ds156'); });
test('bảng chữ A 92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m156-'), 'af-flat', 'af156'); });
test('chụp mẫu mới tem kệ 92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m156-'), 'st-preview', 'st156'); });
test('chụp mẫu mới hộp bánh m92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m156-'), 'cb-flat', 'cb156'); });
test('hộp quà m92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m156-'), 'fb-flat', 'fbx156'); });
test('thiệp cảm ơn m92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m156-'), 'pc-front', 'pcd156'); });
test('sổ ghi chú m156', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m156-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np156-${i + 1}.png`) });
  }
});
test('tạp dề m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m156-'), 'ap-flat', 'ap156'); });
test('decal xe m92 m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m156-'), 'cd-preview', 'cd156'); });
test('thẻ cào m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m156-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc156-${i + 1}.png`) });
  }
});
test('hộp đèn m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m156-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx156-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m156-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc156-${++n}.png`) });
    }
  }
});
test('decal kính m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m156-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd156-${++n}.png`) });
    }
  }
});
test('bảng hiệu m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', (id) => id.startsWith('m156-'), 'sb-preview', 'sb156'); });
test('giấy gói m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m156-'), 'gw-flat', 'gw156'); });
test('nón m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m156-'), 'cap-flat', 'cap156'); });
test('áo thun m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m156-'), 'ts-flat', 'ts156'); });
test('ruy băng m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m156-'), 'rb-flat', 'rib156'); });
const CO156 = ['cafe-badge-r90-boba', 'milktea-badge-r100-lavender', 'cafe-badge-r90-retro', 'milktea-cute-r90-mustard', 'milktea-pattern-cup-cutemint', 'cafe-badge-bean-matcha', 'restaurant-badge-leaf-stout', 'restaurant-minimal-leaf-lavender', 'restaurant-tile-sq90-teal', 'cafe-minimal-bean-cutemint', 'restaurant-minimal-sq100-retro', 'opening-opening-r100-cutemint', 'cafe-badge-sq90-tile', 'wedding-wedding-r90-stout', 'opening-opening-r100-opening', 'restaurant-cute-r90-red'];
const FB156 = ['m156-lau-hop-noir-16-choco-11-matcha-1', 'm156-smash-burger-matcha-8-tomato-2', 'm156-eat-clean-fresh-11-ocean-11-tileblue-3', 'm156-pizza-socola-tileblue-1-black-red-9-ocean-4', 'm156-golden-spoon-olive-10-mustard-5', 'm156-eat-clean-fresh-11-ocean-11-tomato-13-black-red-6', 'm156-pizza-mustard-tileblue-4-sunny-12-cream-brown-7', 'm156-ga-ran-socola-black-red-6-navy-6-olive-8', 'm156-lau-hop-pastel-9-kraft-red-1-tomato-9', 'm156-smash-burger-matcha-8-lavender-1-retro-10', 'm156-lau-hop-coral-7-olive-4-tileblue-10-navy-11', 'm156-ga-ran-socola-black-red-6-ocean-5-tileblue-12', 'm156-banh-mi-coral-crimson-7-matcha-14-mustard-13', 'm156-ga-ran-vang-inkpaper-5-lavender-14-fresh-15-pastel-14', 'm156-lau-hop-noir-16-choco-11-sunny-15', 'm156-lau-hop-pastel-9-kraft-red-1-mustard-16'];
test('ly giữ nhiệt m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m156-'), 'tb-flat', 'tb156'); });
test('hộp trung thu m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => id.startsWith('m156-'), 'mc-preview', 'mc156'); });
test('tem niêm phong m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m156-'), 'seal-preview', 'se156'); });
test('lót ly m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO156.includes(id), 'co-preview-front', 'co156'); });
test('menu cuốn m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m156-'), 'mb-flat', 'mb156'); });
test('chụp mẫu mới hộp đồ ăn m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB156);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb156-${FB156.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});

test('túi nilon  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/plasticbag', 'pb-tpl', (id) => id.startsWith('m172-'), 'pb-flat', 'pb172'); });
test('thùng giao  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/deliverybox', 'db-tpl', (id) => id.startsWith('m172-'), 'db-preview', 'db172'); });
test('túi zip  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/pouch', 'pc-tpl', (id) => id.startsWith('m172-'), 'pc-front', 'pc172'); });
test('chụp mẫu mới tag treo  m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/hangtag');
  await page.getByTestId('ht-tpl').first().waitFor({ timeout: 90_000 });
  const flat = page.getByTestId('tab-flat'); if (await flat.count()) await flat.first().click();
  let n = 0;
  for (const k of ['tag', 'thanks']) {
    await page.getByTestId(`ht-kind-${k}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('ht-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m172-'));
    for (const id of ids) {
      await page.locator(`[data-testid="ht-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('ht-flat').screenshot({ path: path.join(OUT, `ht172-${++n}.png`) });
    }
  }
});
test('nhãn chai lọ  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/label', 'lb-tpl', (id) => id.startsWith('m172-'), 'lb-flat', 'lb172'); });
test('menu treo  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menuboard', 'mbd-tpl', (id) => id.startsWith('m172-'), 'mbd-board', 'mbd172'); });
test('bảng để bàn  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tabletent', 'tt-tpl', (id) => id.startsWith('m172-'), 'tt-faces', 'tt172'); });
test('khay ly  m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cupcarrier', 'cc-tpl', (id) => id.startsWith('m172-'), 'cc-preview', 'cc172'); });
test('túi vải m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tote', 'tt-tpl', (id) => id.startsWith('m172-'), 'tt-flat', 'tote172'); });
test('carton m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/carton', 'ct-tpl', (id) => id.startsWith('m172-'), 'ct-preview', 'ct172'); });
test('khăn ướt m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wetwipe', 'ww-tpl', (id) => id.startsWith('m172-'), 'ww-front', 'ww172'); });
test('túi gạo m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ricebag', 'rb-tpl', (id) => id.startsWith('m172-'), 'rb-preview', 'ric172'); });
test('hộp cứng m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/rigidbox', 'rb-tpl', (id) => id.startsWith('m172-'), 'rb-top', 'rgd172'); });
test('ly giấy m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cup', 'cup-tpl', (id) => id.startsWith('m172-'), 'cup-art', 'cup172'); });
test('hộp khăn m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tissuebox', 'tb-tpl', (id) => id.startsWith('m172-'), 'tb-flat', 'tbx172'); });
test('nhãn dệt m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/wovenlabel', 'wl-tpl', (id) => id.startsWith('m172-'), 'wl-flat', 'wl172'); });
test('thảm m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/doormat', 'dm-tpl', (id) => id.startsWith('m172-'), 'dm-preview', 'dm172'); });
test('ống giấy m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tube', 'tb-tpl', (id) => id.startsWith('m172-'), 'tb-flat', 'tube172'); });
test('cốc m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mug', 'mug-tpl', (id) => id.startsWith('m172-'), 'mug-wrap', 'mug172'); });
test('túi rút m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/drawstring', 'ds-tpl', (id) => id.startsWith('m172-'), 'ds-flat', 'ds172'); });
test('bảng chữ A 92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/aframe', 'af-tpl', (id) => id.startsWith('m172-'), 'af-flat', 'af172'); });
test('chụp mẫu mới tem kệ 92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/shelftalker', 'st-tpl', (id) => id.startsWith('m172-'), 'st-preview', 'st172'); });
test('chụp mẫu mới hộp bánh m92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cakebox', 'cb-tpl', (id) => id.startsWith('m172-'), 'cb-flat', 'cb172'); });
test('hộp quà m92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/favorbox', 'fb-tpl', (id) => id.startsWith('m172-'), 'fb-flat', 'fbx172'); });
test('thiệp cảm ơn m92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/postcard', 'pc-tpl', (id) => id.startsWith('m172-'), 'pc-front', 'pcd172'); });
test('sổ ghi chú m172', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/notepad');
  await page.getByTestId('np-tpl').first().waitFor({ timeout: 90_000 });
  const ids = (await page.getByTestId('np-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m172-'));
  for (const [i, id] of ids.entries()) {
    const b = page.locator(`[data-testid="np-tpl"][data-mau="${id}"]`);
    await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    await b.screenshot({ path: path.join(OUT, `np172-${i + 1}.png`) });
  }
});
test('tạp dề m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/apron', 'ap-tpl', (id) => id.startsWith('m172-'), 'ap-flat', 'ap172'); });
test('decal xe m92 m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cardecal', 'cd-tpl', (id) => id.startsWith('m172-'), 'cd-preview', 'cd172'); });
test('thẻ cào m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/scratchcard');
  await page.getByTestId('sc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const ids = (await page.getByTestId('sc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m172-'));
  for (const [i, id] of ids.entries()) {
    await page.locator(`[data-testid="sc-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
    await page.getByTestId('sc-reveal').locator('xpath=../../..').screenshot({ path: path.join(OUT, `sc172-${i + 1}.png`) });
  }
});
test('hộp đèn m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/lightbox');
  await page.getByTestId('lx-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['round', 'wall', 'stand']) {
    await page.getByTestId(`lx-kind-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('lx-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m172-'));
    for (const id of ids) {
      await page.locator(`[data-testid="lx-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.locator('[data-testid="lx-preview"]').locator('..').screenshot({ path: path.join(OUT, `lx172-${++n}.png`) });
    }
  }
});
test('chụp mẫu mới voucher tiệm m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/voucher');
  await page.getByTestId('vc-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const kind of ['voucher', 'loyalty', 'coupon']) {
    await page.getByTestId(`vc-kind-${kind}`).click(); await page.waitForTimeout(300);
    const ids = (await page.getByTestId('vc-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id: string) => id.startsWith('m172-'));
    for (const id of ids) {
      await page.locator(`[data-testid="vc-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('vc-front').screenshot({ path: path.join(OUT, `vc172-${++n}.png`) });
    }
  }
});
test('decal kính m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/windowdecal');
  await page.getByTestId('wd-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  let n = 0;
  for (const k of ['cut', 'print', 'oneway']) {
    await page.getByTestId(`wd-type-${k}`).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('wd-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => id.startsWith('m172-'));
    for (const id of ids) {
      await page.locator(`[data-testid="wd-tpl"][data-mau="${id}"]`).first().click(); await page.waitForTimeout(400);
      await page.getByTestId('wd-preview').first().screenshot({ path: path.join(OUT, `wd172-${++n}.png`) });
    }
  }
});
test('bảng hiệu m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/signboard', 'sb-tpl', (id) => id.startsWith('m172-'), 'sb-preview', 'sb172'); });
test('giấy gói m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/giftwrap', 'gw-tpl', (id) => id.startsWith('m172-'), 'gw-flat', 'gw172'); });
test('nón m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/cap', 'cap-tpl', (id) => id.startsWith('m172-'), 'cap-flat', 'cap172'); });
test('áo thun m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tshirt', 'ts-tpl', (id) => id.startsWith('m172-'), 'ts-flat', 'ts172'); });
test('ruy băng m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/ribbon', 'rb-tpl', (id) => id.startsWith('m172-'), 'rb-flat', 'rib172'); });
const FB172 = ['m172-pizza-socola-kraft-red-1', 'm172-pizza-socola-tileblue-1-black-red-9-cream-brown-2', 'm172-eat-clean-mustard-3', 'm172-banh-mi-coral-crimson-7-olive-4-tileblue-4', 'm172-smash-burger-matcha-8-lavender-1-mustard-5', 'm172-banh-mi-coral-crimson-7-black-red-6', 'm172-pizza-coral-olive-7', 'm172-smash-burger-matcha-8-lavender-1-retro-10-candy-8', 'm172-ga-ran-vang-inkpaper-5-lavender-14-fresh-15-kraft-9', 'm172-pizza-socola-tileblue-1-black-red-9-ocean-4-matcha-10', 'm172-pizza-socola-tileblue-1-black-red-9-noir-11', 'm172-golden-spoon-olive-10-black-red-12', 'm172-banh-mi-coral-crimson-7-matcha-14-fresh-13', 'm172-ga-ran-vang-inkpaper-5-lavender-14-kraft-red-2-coral-14', 'm172-eat-clean-fresh-11-ocean-11-tomato-13-black-red-6-candy-15', 'm172-banh-mi-coral-lavender-16'];
test('chụp mẫu mới hộp đồ ăn m172', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/foodbox');
  await page.getByTestId('fb-tpl').first().waitFor({ timeout: 90_000 });
  await page.getByTestId('tab-flat').click();
  const left = new Set(FB172);
  const kinds = page.getByTestId('fb-kind');
  for (let k = 0; k < await kinds.count() && left.size; k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(300);
    for (const id of [...left]) {
      const b = page.locator(`[data-testid="fb-tpl"][data-mau="${id}"]`);
      if (!(await b.count())) continue;
      await b.first().click(); await page.waitForTimeout(250);
      await page.locator('[data-testid="fb-flat"] svg').screenshot({ path: path.join(OUT, `fb172-${FB172.indexOf(id) + 1}.png`) });
      left.delete(id);
    }
  }
});
const CO172 = ['restaurant-minimal-leaf-retro', 'cafe-pattern-bean-red', 'milktea-minimal-leaf-inkpaper', 'milktea-stamp-r90-retroteal', 'cafe-badge-sq90-retroteal', 'milktea-badge-r90-opening', 'milktea-badge-cup-inkpaper', 'milktea-cute-r90-red', 'cafe-stamp-sq90-coral', 'milktea-badge-r100-mustard', 'cafe-badge-bean-navy', 'milktea-badge-r90-ocean', 'cafe-badge-bean-stout', 'beer-badge-r100-matcha', 'wedding-wedding-leaf-boba', 'milktea-minimal-leaf-boba'];
test('ly giữ nhiệt m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/tumbler', 'tb-tpl', (id) => id.startsWith('m172-'), 'tb-flat', 'tb172'); });
test('hộp trung thu m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/mooncakebox', 'mc-tpl', (id) => id.startsWith('m172-'), 'mc-preview', 'mc172'); });
test('tem niêm phong m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/seal', 'seal-tpl', (id) => id.startsWith('m172-'), 'seal-preview', 'se172'); });
test('lót ly m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO172.includes(id), 'co-preview-front', 'co172'); });
test('menu cuốn m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/menubook', 'mb-tpl', (id) => id.startsWith('m172-'), 'mb-flat', 'mb172'); });
const CV172 = ['leftbar-forest', 'leftbar-clay', 'leftbar-mustard', 'leftbar-olive', 'split-gold', 'split-coral', 'split-olive', 'split-teal', 'centered-coral', 'centered-burgundy', 'centered-clay', 'centered-mustard', 'minimal-mustard', 'minimal-coral', 'minimal-gold', 'minimal-forest', 'corner-coral', 'corner-mustard', 'corner-navy', 'corner-burgundy', 'dark-teal', 'dark-olive', 'dark-forest', 'dark-mustard', 'rightband-clay', 'rightband-olive', 'rightband-mustard', 'rightband-slate', 'wave-mustard', 'wave-forest', 'wave-slate', 'wave-burgundy', 'frame-navy', 'frame-teal', 'frame-indigo', 'frame-coral', 'diagonal-mustard', 'diagonal-olive', 'diagonal-burgundy', 'diagonal-coral', 'monogram-olive', 'monogram-teal', 'monogram-coral', 'monogram-mustard', 'footer-olive', 'footer-burgundy', 'footer-coral', 'footer-teal', 'thuphap-giayxanh', 'gachbong-tilemustard', 'retro-retroolive', 'kawaii-lavender', 'kawaii-peach', 'brutal-blime', 'kraft-kraftred'];
test('card visit m172', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/cardvisit', 'cv-tpl', (id) => CV172.includes(id), 'cv-front', 'cv172'); });
const ST172 = ['promo-lavender', 'grand-teal', 'service-coral', 'event-forest', 'badge-dark', 'badge-forest', 'badge-mustard', 'frame-coral', 'frame-indigo', 'frame-purple', 'frame-mustard', 'diagonal-clay', 'diagonal-forest', 'diagonal-dark', 'thuphap-forest', 'thuphap-purple', 'thuphap-indigo', 'thuphap-dark', 'thuphap-lavender', 'tile-clay', 'tile-dark', 'tile-indigo', 'tile-mint', 'tile-forest', 'retro-clay', 'retro-mustard', 'retro-mint', 'retro-indigo', 'retro-dark', 'cute-indigo', 'cute-mint', 'cute-clay', 'cute-forest', 'cute-navy'];
test('standee m172', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/standee', 'st-tpl', (id) => ST172.includes(id), 'st-preview', 'std172'); });
const BN172 = ['hiring-burgundy-baloo-cute', 'welcome-teal-baloo-cute', 'promo-indigo-playfair-tile', 'welcome-red-playfair-tile', 'promo-red-playfair-tile', 'promo-red-brush-enso', 'promo-orange-playfair-tile', 'hiring-orange-brush-enso', 'welcome-purple-brush-enso', 'hiring-black-bvp', 'promo-burgundy-bungee-retro', 'welcome-purple-bungee-retro', 'welcome-teal-brush-enso', 'promo-navy-bungee-retro', 'hiring-purple-baloo-cute', 'promo-orange-bungee-retro', 'grand-black-playfair-tile', 'grand-mint-playfair-tile', 'promo-navy-brush-enso', 'welcome-indigo-brush-enso', 'grand-ocean-bungee-retro', 'grand-coral-bungee-retro', 'promo-purple-bungee-retro', 'grand-purple-playfair-tile'];
test('băng rôn m172', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/banner', 'bn-tpl', (id) => BN172.includes(id), 'bn-preview', 'bn172'); });
const ENV156 = ['lixi-arch-kem', 'lixi-sun-reu', 'lixi-sun-kem', 'lixi-frame-hongpastel', 'lixi-mai-tham', 'lixi-sun-hong', 'lixi-caudoi-navy', 'lixi-bunting-reu', 'lixi-frame-reu', 'lixi-caudoi-trang', 'lixi-phuc-hongpastel', 'lixi-quyt-trang', 'lixi-phuc-giay', 'lixi-mai-giay', 'lixi-quyt-navy', 'lixi-bunting-den', 'lixi-mai-hongpastel', 'lixi-sun-giay', 'lixi-caudoi-ngoc', 'lixi-caudoi-hong', 'lixi-wave-giay', 'lixi-arch-navy', 'lixi-bold-reu', 'lixi-thuphap-reu', 'lixi-fanfan-trang', 'lixi-thuphap-ngoc', 'lixi-phuc-cam', 'lixi-quyt-tham', 'lixi-arch-giay', 'lixi-phuc-reu', 'lixi-fanfan-giay', 'lixi-bold-cam'];
const MG156 = ['spa-r60-candy', 'kinder-card-green', 'taxi-card-lavender', 'food-tall-pizza', 'spa-r80-candy', 'food-bubble-pink', 'kinder-bubble-navy', 'food-tall-ocean', 'taxi-tall-blue', 'food-tall-blue', 'taxi-card-milktea', 'spa-card-coral', 'food-cup-purple', 'food-card-sky', 'spa-bubble-navy', 'repair-r80-sky', 'kinder-r80-lavender', 'repair-r80-taxi', 'food-card-teal', 'realty-tall-pink', 'repair-tall-retro70', 'food-cup-pink', 'repair-card-red', 'spa-r60-taxi', 'food-card-tileblue', 'food-card-blue', 'realty-tall-mustard', 'repair-r80-red', 'repair-bubble-mustard', 'food-pizza-pink', 'repair-r80-pizza', 'spa-bubble-ocean'];
test('nam châm m156', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => MG156.includes(id), 'mg-preview', 'mg156'); });
test('phong bì m156', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/envelope');
  await page.getByTestId('env-tpl').first().waitFor({ timeout: 90_000 });
  let n = 0;
  const kinds = page.getByTestId('env-kind');
  for (let k = 0; k < await kinds.count(); k++) {
    await kinds.nth(k).click(); await page.waitForTimeout(400);
    const ids = (await page.getByTestId('env-tpl').evaluateAll((els) => els.map((e) => e.getAttribute('data-mau') || ''))).filter((id) => ENV156.includes(id));
    for (const id of ids) {
      await page.locator(`[data-testid="env-tpl"][data-mau="${id}"]`).click(); await page.waitForTimeout(400);
      await page.getByTestId('env-dieline').screenshot({ path: path.join(OUT, `env156-${++n}.png`) });
    }
  }
});
test('đồ bàn ăn m172', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/tableware', 'tw-tpl', (id) => id.startsWith('m172-'), 'tw-liner', 'tw172'); });
const PK172 = ['m172-carry-banh-choco', 'm172-carry-banh-cream', 'm172-carry-banh-lavender', 'm172-carry-banh-coral', 'm172-carry-banh-sky', 'm172-carry-tet-clay', 'm172-carry-tet-inkpaper', 'm172-carry-tet-navy', 'm172-carry-tet-mustard', 'm172-carry-fruit-forest', 'm172-carry-fruit-mustard', 'm172-carry-fruit-coral', 'm172-carry-fruit-kraft', 'm172-carry-beauty-blush', 'm172-carry-beauty-lavender', 'm172-carry-beauty-black', 'm172-carry-beauty-sky', 'm172-carry-classic-forest', 'm172-carry-classic-teal', 'm172-carry-classic-clay', 'm172-carry-classic-black'];
test('túi xách giấy m172', async ({ page }) => {
  test.setTimeout(400_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/packaging?kind=carry');
  await page.getByTestId('pkg-tpl').first().waitFor({ timeout: 90_000 });
  for (const [i, k] of PK172.entries()) {
    const b = page.locator(`[data-testid="pkg-tpl"][data-mau="${k}"]`);
    await b.scrollIntoViewIfNeeded(); await expect(b.locator('img')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(300);
    await b.screenshot({ path: path.join(OUT, `pk172-${i + 1}.png`) });
  }
});

const ST188 = ['promo-dark', 'promo-mint', 'grand-mustard', 'grand-lavender', 'service-red', 'service-mustard', 'event-clay', 'event-coral', 'badge-indigo', 'badge-lavender', 'frame-red', 'frame-teal', 'diagonal-mint', 'diagonal-lavender', 'thuphap-teal', 'thuphap-mustard', 'tile-coral', 'tile-lavender', 'retro-navy', 'retro-lavender', 'cute-coral', 'cute-mustard'];
test('standee m188', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/standee', 'st-tpl', (id) => ST188.includes(id), 'st-preview', 'std188'); });
const BN188 = ['welcome-retro70-playfair-tile', 'promo-teal-brush-enso', 'grand-blush-bungee-retro', 'welcome-indigo-bungee-retro', 'grand-red-bungee-retro', 'promo-ivory-brush-enso', 'grand-ivory-playfair', 'grand-indigo-playfair', 'hiring-purple-bungee-retro', 'grand-burgundy-bungee-retro', 'promo-mustard-playfair', 'welcome-retro70-brush-enso', 'promo-mint-playfair-tile', 'hiring-inkpaper-bungee-retro', 'promo-candy-playfair', 'hiring-mint-brush-enso', 'hiring-black-baloo-cute', 'welcome-candy-playfair-tile', 'grand-tileblue-playfair', 'promo-red-bungee-retro', 'welcome-black-playfair-tile', 'promo-ivory-montserrat', 'promo-burgundy-oswald', 'grand-purple-bungee-retro'];
test('băng rôn m188', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/banner', 'bn-tpl', (id) => BN188.includes(id), 'bn-preview', 'bn188'); });
test('mái hiên m188', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/awning', 'aw-tpl', (id) => id.startsWith('m188-'), 'aw-front', 'aw188'); });
test('ô dù m188', async ({ page }) => { test.setTimeout(300_000); await shoot(page, '/studio/umbrella', 'umb-tpl', (id) => id.startsWith('m188-'), 'umb-flat', 'umb188'); });
test('bảng QR m188', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/qrstand', 'qs-tpl', (id) => /-(inkpaper|tileblue|retro70|candy)$|^(tile|retro)-dark$/.test(id), 'qs-card', 'qs188'); });
const FL188 = ["service-red","hiring-purple","hiring-rose","hiring-forest","swiss-rose","swiss-forest","swiss-orange","swiss-indigo","retro-purple","brutal-red","brutal-navy","brutal-rose","brutal-teal","brutal-inkpaper","course-rose","course-forest","course-clay","grand-orange","grand-indigo","sale-rose","service-orange","service-indigo","menu-purple","menu-rose","hiring-clay","hiring-inkpaper","swiss-inkpaper","swiss-tileblue","retro-rose","retro-indigo","brutal-tileblue","brutal-retro70","course-dark","course-inkpaper"];
test("tờ rơi m188", async ({ page }) => { test.setTimeout(400_000); await shoot(page, "/studio/flyer", "fl-tpl", (id) => FL188.includes(id), "fl-front", "fl188"); });
test("sổ hoá đơn m188", async ({ page }) => { test.setTimeout(300_000); await shoot(page, "/studio/receiptbook", "rb-tpl", (id) => id.startsWith("m188-"), "rb-preview", "rb188"); });
test("túi đồ ăn m188", async ({ page }) => { test.setTimeout(300_000); await shoot(page, "/studio/foodbag", "fbg-tpl", (id) => id.startsWith("m188-"), "fbg-face", "fbg188"); });
const BR188 = ["spa-red","spa-navy","spa-teal","spa-forest","spa-clay","restaurant-navy","restaurant-purple","restaurant-rose","restaurant-teal","restaurant-orange","clinic-red","clinic-purple","clinic-rose","clinic-forest","clinic-clay","cafe-red","cafe-navy","cafe-purple","cafe-rose","cafe-teal","gym-navy","gym-purple","gym-rose","gym-teal","gym-forest","studio-red","studio-navy","studio-teal","studio-forest","studio-clay"];
test("brochure m188", async ({ page }) => { test.setTimeout(400_000); await shoot(page, "/studio/brochure", "br-tpl", (id) => BR188.includes(id), "br-outside", "br188"); });
const CV188 = ['leftbar-gold', 'leftbar-coral', 'leftbar-slate', 'split-burgundy', 'split-mustard', 'split-slate', 'centered-indigo', 'centered-forest', 'centered-olive', 'minimal-indigo', 'minimal-teal', 'minimal-olive', 'corner-olive', 'corner-gold', 'corner-slate', 'dark-clay', 'dark-coral', 'dark-slate', 'rightband-indigo', 'rightband-forest', 'rightband-coral', 'wave-olive', 'wave-gold', 'wave-coral', 'frame-clay', 'frame-mustard', 'frame-olive', 'diagonal-forest', 'diagonal-gold', 'diagonal-slate', 'monogram-navy', 'monogram-indigo', 'monogram-clay', 'footer-mustard', 'footer-gold', 'footer-slate'];
test("card visit m188", async ({ page }) => { test.setTimeout(400_000); await shoot(page, "/studio/cardvisit", "cv-tpl", (id) => CV188.includes(id), "cv-front", "cv188"); });
const BD188 = ['header-forest', 'header-orange', 'wave-navy', 'side-indigo', 'side-red', 'minimal-indigo', 'hero-forest', 'dark-teal', 'dark-indigo', 'dark-red', 'dark-forest', 'dark-orange', 'dark-purple', 'tile-purple', 'brush-teal'];
test("thẻ nhân viên m188", async ({ page }) => { test.setTimeout(300_000); await shoot(page, "/studio/badge", "bd-tpl", (id) => BD188.includes(id), "bd-front", "bd188"); });
test("bảng tên m188", async ({ page }) => { test.setTimeout(300_000); await shoot(page, "/studio/nametag", "nt-tpl", (id) => id.startsWith("m188-"), "nt-preview", "nt188"); });

// m189: +24 mẫu mỗi món tiệm còn ít
for (const [name, url, tpl, view, pfx] of [
  ['hộp đồ ăn', '/studio/foodbox', 'fb-tpl', 'fb-flat', 'fb189'],
  ['biển chỉ dẫn', '/studio/signboard', 'sb-tpl', 'sb-preview', 'sb189'],
  ['hộp khăn giấy', '/studio/tissuebox', 'tb-tpl', 'tb-flat', 'tbx189'],
  ['giấy gói', '/studio/giftwrap', 'gw-tpl', 'gw-flat', 'gw189'],
  ['bảng để bàn', '/studio/tabletent', 'tt-tpl', 'tt-faces', 'tt189'],
  ['thùng carton', '/studio/carton', 'ct-tpl', 'ct-preview', 'ct189'],
  ['postcard', '/studio/postcard', 'pc-tpl', 'pc-front', 'pcd189'],
] as const) {
  test(`${name} m189`, async ({ page }) => { test.setTimeout(400_000); await shoot(page, url, tpl, (id) => id.startsWith('m189-'), view, pfx); });
}

// m190: phong bì (chỉ QC), nam châm, lót ly, băng keo, đồ bàn ăn
const MG190 = ['spa-r80-tileblue', 'spa-r60-ocean', 'spa-tall-tileblue', 'repair-r80-inkpaper', 'kinder-r80-retro70', 'taxi-card-purple', 'taxi-card-candy', 'food-cup-sky', 'food-card-navy', 'realty-tall-coral', 'spa-card-teal', 'repair-bubble-candy', 'kinder-house-pizza', 'taxi-card-coral', 'food-tall-navy', 'realty-card-blue', 'spa-drop-sky', 'repair-r80-mustard', 'kinder-r80-mustard', 'realty-house-blue', 'taxi-card-sky', 'repair-card-coral', 'food-pizza-coral', 'repair-r80-tileblue'];
const CO190 = ['cafe-badge-bean-boba', 'opening-opening-leaf-retro', 'milktea-badge-cup-mustard', 'wedding-wedding-sq90-retro', 'opening-opening-r100-pastel', 'wedding-wedding-r90-tilered', 'cafe-badge-bean-retroteal', 'cafe-minimal-bean-inkpaper', 'restaurant-tile-sq90-pastel', 'restaurant-minimal-sq100-tile', 'cafe-tile-r100-amber', 'restaurant-badge-leaf-red', 'opening-opening-r100-espresso', 'cafe-minimal-bean-wedding', 'restaurant-badge-r100-cutemint', 'beer-badge-r100-opening', 'milktea-badge-cup-pastel', 'beer-retro-sq90-amber', 'cafe-minimal-bean-coral', 'milktea-cute-r90-lavender', 'restaurant-minimal-leaf-teal', 'beer-badge-sq100-matcha', 'beer-retro-r100-retroteal', 'milktea-brush-leaf-tilered'];
test('nam châm m190', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/magnet', 'mg-tpl', (id) => MG190.includes(id), 'mg-preview', 'mg190'); });
test('lót ly m190', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/coaster', 'co-tpl', (id) => CO190.includes(id), 'co-preview-front', 'co190'); });
test('băng keo m190', async ({ page }) => { test.setTimeout(400_000); await shoot(page, '/studio/tape', 'tp-tpl', (id) => id.startsWith('m190-'), 'tp-flat', 'tp190'); });
test('đồ bàn ăn m190', async ({ page }) => { test.setTimeout(500_000); await shoot(page, '/studio/tableware', 'tw-tpl', (id) => id.startsWith('m190-'), 'tw-liner', 'tw190'); });

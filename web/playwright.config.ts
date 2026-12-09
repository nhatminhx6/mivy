import { defineConfig } from '@playwright/test';

// Test QC: render mọi poster rồi tự chấm lỗi layout. Dùng Chrome sẵn có (channel 'chrome').
// 2 chế độ:
//  - mặc định (npm run test:qc): dùng chung web dev 3009 đang chạy; 3009 trống thì tự bật tạm rồi TẮT sau test.
//  - QC riêng (npm run test:qc:rieng): web riêng cổng 3011 + thư mục build .next-qc → không bao giờ đụng web 3009 của anh.
const BASE = process.env.QC_BASE || 'http://localhost:3009';
const PORT = new URL(BASE).port || '3009';
const OWN_DIST = PORT === '3009' ? '' : `NEXT_DIST_DIR=${process.env.NEXT_DIST_DIR || '.next-qc'} `;
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results/_pw', // Playwright xoá outputDir mỗi lần chạy → để riêng, ảnh QC ở test-results/<món> không bị xoá
  timeout: 90_000,
  fullyParallel: false,
  use: {
    baseURL: BASE,
    channel: 'chrome',
    headless: true,
  },
  webServer: {
    // cổng lấy theo QC_BASE (vd audit file in chạy server riêng 3039 + NEXT_DIST_DIR=.next-audit)
    command: `${OWN_DIST}npx next dev -p ${PORT}`,
    url: BASE,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});

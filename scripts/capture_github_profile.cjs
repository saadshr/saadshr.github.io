// Capture the public profile in an isolated, signed-out Chrome context at native 2x DPR.
// node scripts/capture_github_profile.cjs <existing-playwright-module> <new-source-directory>
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require(process.argv[2]);

(async () => {
  const destination = path.resolve(process.argv[3]);
  const source = path.join(destination, 'github-profile-4k.png');
  const manifest = path.join(destination, 'capture-manifest.json');
  if (fs.existsSync(source) || fs.existsSync(manifest)) throw new Error('Refusing to overwrite a capture');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2,
      colorScheme: 'light', reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto('https://github.com/saadshr', { waitUntil: 'load', timeout: 60000 });
    await page.locator('.vcard-fullname').waitFor();
    await page.locator('.markdown-body img[src$="/assets/profile-banner.svg"]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].filter(image => {
      const rect = image.getBoundingClientRect();
      return rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight;
    }).every(image => image.complete && image.naturalWidth > 0));
    let previous;
    let stable = 0;
    for (let attempt = 0; attempt < 40 && stable < 4; attempt++) {
      const geometry = JSON.stringify(await page.locator('.markdown-body').boundingBox());
      stable = geometry === previous ? stable + 1 : 0;
      previous = geometry;
      await page.waitForTimeout(150);
    }
    if (stable < 4) throw new Error('Profile layout has not settled');
    const profile = await page.locator('.h-card').boundingBox();
    const readme = await page.locator('.markdown-body').boundingBox();
    const left = Math.floor(profile.x - 16);
    const top = Math.floor(profile.y - 12);
    const width = Math.ceil(readme.x + readme.width + 24 - left);
    // Match the focused LinkedIn header's proportions, without changing the source UI.
    const height = Math.round(width * 487 / 791);
    if (left < 0 || top < 0 || left + width > 1920 || top + height > 1080) {
      throw new Error('The profile no longer fits the expected crop; review its layout');
    }
    const dpr = await page.evaluate(() => devicePixelRatio);
    const pixels = await page.screenshot({ scale: 'device', animations: 'disabled' });
    const physical = [pixels.readUInt32BE(16), pixels.readUInt32BE(20)];
    if (dpr !== 2 || physical[0] !== 3840 || physical[1] !== 2160) throw new Error('Unexpected capture resolution');
    fs.mkdirSync(destination, { recursive: true });
    fs.writeFileSync(source, pixels, { flag: 'wx' });
    fs.writeFileSync(manifest, JSON.stringify({
      url: page.url(), captured: new Date().toISOString(), browser: browser.version(),
      viewport_css: [1920, 1080], device_pixel_ratio: dpr, capture_pixels: physical,
      capture_sha256: crypto.createHash('sha256').update(pixels).digest('hex'),
      crop_pixels: [left * dpr, top * dpr, (left + width) * dpr, (top + height) * dpr],
      scope: 'Public, signed-out profile. Native viewport capture and a geometric crop only.'
    }, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ source, physical, dpr }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });

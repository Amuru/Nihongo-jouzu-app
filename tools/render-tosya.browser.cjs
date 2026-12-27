// Regenerate the offline WebGL fallback only when Tosya's geometry, lighting or poses change.
const { chromium } = require('playwright-core');
const { writeFileSync } = require('node:fs');
const { buildSync } = require('esbuild');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 2 });
    const bundle = buildSync({
      stdin: {
        contents: "export * from './src/ui/tosya-viewer.js'; export * from './src/ui/tosya-frames.js';",
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
      format: 'iife',
      globalName: 'Tosya',
    });
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const image = await page.evaluate(() => {
      const { createRenderer, expressions, angles, columns, phases } = window.Tosya;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!context) throw Error('WebGL 2 is required to render the atlas');
      const draw = createRenderer(canvas, context);
      const atlas = document.createElement('canvas'),
        n = expressions.length,
        size = 208;
      atlas.width = columns * size;
      atlas.height = Math.ceil((n * phases + angles) / columns) * size;
      const ctx = atlas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      for (let i = 0; i < angles + n * phases; i++) {
        const from = Math.floor(i / phases);
        if (i < n * phases) draw(0, 0, from, (from + 1) % n, (i % phases) / phases);
        else draw(((i - n * phases) * 360) / angles, 0, 0, 0, 1);
        ctx.drawImage(canvas, (i % columns) * size, Math.floor(i / columns) * size, size, size);
      }
      return atlas.toDataURL('image/webp', 0.77);
    });
    if (!image.startsWith('data:image/webp;')) throw Error('WebP export failed');
    writeFileSync('src/tosya-poses.webp', Buffer.from(image.split(',')[1], 'base64'));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

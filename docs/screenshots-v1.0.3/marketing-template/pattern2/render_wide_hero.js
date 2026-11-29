const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIR = __dirname;
const TEMPLATE = fs.readFileSync(path.join(DIR, 'template_wide.html'), 'utf8');
const OUT = path.join(DIR, 'out', 'wide');
fs.mkdirSync(OUT, { recursive: true });
const SRC = '/Users/keitomiwa/Developer/nomikai-seisan-app/docs/screenshots-v1.0.3/6.9-inch';

const slide = {
  name: '01-hero-result-wide',
  headlineA: '上司は多めに、<br>新人は<span class="accent">少なめに</span>。',
  subcopyA: '役職・年次で決まる自動傾斜精算',
  headlineB: '倍率は、<br><span class="accent">自由自在</span>。',
  subcopyB: '自動で決めても、あとから調整してもいい',
  img: path.join(DIR, 'ref', 'combo-hero.png'),
  bubble: '2.0倍も<br>お好みで',
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2640, height: 2868 } });
  const html = TEMPLATE
    .replace('{{HEADLINE_A}}', slide.headlineA)
    .replace('{{SUBCOPY_A}}', slide.subcopyA)
    .replace('{{HEADLINE_B}}', slide.headlineB)
    .replace('{{SUBCOPY_B}}', slide.subcopyB)
    .replace('{{IMG_PATH}}', 'file://' + slide.img)
    .replace('{{BUBBLE_LABEL}}', slide.bubble);
  const tmpHtml = path.join(DIR, `_tmp_${slide.name}.html`);
  fs.writeFileSync(tmpHtml, html);
  await page.goto('file://' + tmpHtml, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const img = document.querySelector('.device img');
    return img && img.complete && img.naturalWidth > 0;
  });
  await page.waitForTimeout(300);
  const fullPath = path.join(OUT, `${slide.name}-FULL.png`);
  await page.screenshot({ path: fullPath });
  fs.unlinkSync(tmpHtml);
  await browser.close();
  console.log('rendered full wide canvas:', fullPath);
})();

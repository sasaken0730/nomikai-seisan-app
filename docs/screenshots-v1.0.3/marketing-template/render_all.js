const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIR = __dirname;
const TEMPLATE = fs.readFileSync(path.join(DIR, 'template_flat.html'), 'utf8');
const OUT = path.join(DIR, 'out', 'flat_final');
fs.mkdirSync(OUT, { recursive: true });
const SRC = '/Users/keitomiwa/Developer/nomikai-seisan-app/docs/screenshots-v1.0.3/6.9-inch';

const slides = [
  {
    name: '01-hero-result',
    headline: '上司は多めに、<br>新人は<span class="accent">少なめに</span>。',
    subcopy: '役職・年次で決まる自動傾斜精算',
    img: path.join(SRC, '03-result-amounts.png'),
    bubble: '傾斜<br>2.0倍',
    bubbleTop: 970,
  },
  {
    name: '02-home',
    headline: 'はじめの一歩は、<br><span class="accent">ワンタップ</span>から。',
    subcopy: '新規精算・履歴・テンプレートがすぐ開ける',
    img: path.join(SRC, '01-home.png'),
    bubble: 'いつでも<br>すぐ開ける',
    bubbleTop: 1460,
  },
  {
    name: '03-input-attendance',
    headline: '役職を選ぶだけで、<br>傾斜に<span class="accent">反映</span>。',
    subcopy: '出欠・立替・固定額もその場で調整',
    img: path.join(SRC, '02-participants-and-fixed-amount.png'),
    bubble: '長押しで<br>金額固定',
    bubbleTop: 960,
  },
  {
    name: '04-settlement-copy',
    headline: '支払う相手まで、<br><span class="accent">自動</span>で整理。',
    subcopy: 'LINEにそのまま貼れる、表でもコピー',
    img: path.join(SRC, '04-settlement-and-copy.png'),
    bubble: '表で<br>コピー',
    bubbleTop: 960,
  },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1320, height: 2868 } });

  for (const s of slides) {
    const html = TEMPLATE
      .replace('{{HEADLINE}}', s.headline)
      .replace('{{SUBCOPY}}', s.subcopy)
      .replace('{{IMG_PATH}}', 'file://' + s.img)
      .replace('{{BUBBLE_LABEL}}', s.bubble)
      .replace('{{BUBBLE_TOP}}', String(s.bubbleTop));
    const tmpHtml = path.join(DIR, `_tmp_${s.name}.html`);
    fs.writeFileSync(tmpHtml, html);
    await page.goto('file://' + tmpHtml, { waitUntil: 'load' });
    await page.waitForFunction(() => {
      const img = document.querySelector('.device img');
      return img && img.complete && img.naturalWidth > 0;
    });
    await page.waitForTimeout(250);
    const outPath69 = path.join(OUT, `${s.name}.png`);
    await page.screenshot({ path: outPath69 });
    fs.unlinkSync(tmpHtml);
    const outPath63 = path.join(OUT, `${s.name}-6.3in.png`);
    execSync(`sips -z 2622 1206 "${outPath69}" --out "${outPath63}"`, { stdio: 'ignore' });
    console.log('done', s.name);
  }

  await browser.close();
})();

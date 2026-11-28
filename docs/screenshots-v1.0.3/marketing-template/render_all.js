// 傾斜精算くん - App Store申請用スクリーンショット(立体テンプレート版)生成スクリプト
//
// 使い方:
//   cd docs/screenshots-v1.0.3/marketing-template
//   npm init -y && npm install playwright && npx playwright install chromium
//   node render_all.js
//
// 出力先: ../6.9-inch-styled/ と ../6.3-inch-medium-styled/ (既存ファイルを上書き)
// コピーや画像を差し替えたい場合は下の slides 配列を編集するだけでよい。
// 日本語フォントはmacOS標準の Hiragino Sans を使用(別途フォント導入は不要)。

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIR = __dirname;
const TEMPLATE = fs.readFileSync(path.join(DIR, 'template.html'), 'utf8');

const SRC = path.join(DIR, '..', '6.9-inch'); // 元になる生スクリーンショット
const OUT_69 = path.join(DIR, '..', '6.9-inch-styled');
const OUT_63 = path.join(DIR, '..', '6.3-inch-medium-styled');
fs.mkdirSync(OUT_69, { recursive: true });
fs.mkdirSync(OUT_63, { recursive: true });

const slides = [
  {
    name: '01-hero-result',
    headline: '上司は多めに、<br>新人は<span class="accent">少なめに</span>。',
    subcopy: '役職・年次で決まる自動傾斜精算',
    img: path.join(SRC, '03-result-amounts.png'),
    cardEmoji: '⚖️',
    cardLabel: '傾斜 2.0倍',
    cardSub: '役職・年次で自動計算',
  },
  {
    name: '02-home',
    headline: 'はじめの一歩は、<br><span class="accent">ワンタップ</span>から。',
    subcopy: '新規精算・履歴・テンプレートがすぐ開ける',
    img: path.join(SRC, '01-home.png'),
    cardEmoji: '📋',
    cardLabel: 'テンプレート',
    cardSub: 'よく使う設定を保存',
  },
  {
    name: '03-input-attendance',
    headline: '役職を選ぶだけで、<br>傾斜に<span class="accent">反映</span>。',
    subcopy: '出欠・立替・固定額もその場で調整',
    img: path.join(SRC, '02-participants-and-fixed-amount.png'),
    cardEmoji: '💡',
    cardLabel: '長押しで固定',
    cardSub: '遅刻・奢りにも対応',
  },
  {
    name: '04-settlement-copy',
    headline: '支払う相手まで、<br><span class="accent">自動</span>で整理。',
    subcopy: 'LINEにそのまま貼れる、表でもコピー',
    img: path.join(SRC, '04-settlement-and-copy.png'),
    cardEmoji: '📋',
    cardLabel: '表でコピー',
    cardSub: 'スプレッドシートへ',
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
      .replace('{{CARD_EMOJI}}', s.cardEmoji)
      .replace('{{CARD_LABEL}}', s.cardLabel)
      .replace('{{CARD_SUB}}', s.cardSub);
    const tmpHtml = path.join(DIR, `_tmp_${s.name}.html`);
    fs.writeFileSync(tmpHtml, html);
    await page.goto('file://' + tmpHtml);
    await page.waitForTimeout(120);

    const outPath69 = path.join(OUT_69, `${s.name}.png`);
    await page.screenshot({ path: outPath69 });
    fs.unlinkSync(tmpHtml);

    const outPath63 = path.join(OUT_63, `${s.name}.png`);
    execSync(`sips -z 2622 1206 "${outPath69}" --out "${outPath63}"`, { stdio: 'ignore' });

    console.log('done', s.name);
  }

  await browser.close();
})();

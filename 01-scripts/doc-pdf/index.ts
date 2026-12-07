import {readFileSync, rmSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, relative, resolve} from 'node:path';

import {marpCli} from '@marp-team/marp-cli';
import {mdToPdf} from 'md-to-pdf';

const ROOT = resolve(__dirname, '../..');
const STYLESHEET = resolve(__dirname, 'style.css');
const SLIDE_THEME = resolve(__dirname, 'slide.css');

// スライド用の Marp 設定（h2・h3 ごとにスライドを区切る）
const SLIDE_DIRECTIVES = ['theme: doc-slide', 'size: 16:9', 'paginate: true', 'headingDivider: [2, 3]'];

// PDF では閉じた <details> の中身が出力されないため、すべて開いた状態にする
const preprocess = (markdown: string) => markdown.replace(/<details(?![^>]*\bopen\b)/g, '<details open');

// 資料形式の PDF（A4）を出力する
const convertDocument = async (mdPath: string) => {
  const dest = mdPath.replace(/\.md$/, '.pdf');

  await mdToPdf(
    {content: preprocess(readFileSync(mdPath, 'utf-8'))},
    {
      dest,
      basedir: dirname(mdPath), // 画像などの相対パスを Markdown の位置から解決する
      css: readFileSync(STYLESHEET, 'utf-8'), // 既定スタイルに追加で適用する
      // コンテナ内（root 実行）では Chromium のサンドボックスが使えないため無効化する
      launch_options: process.getuid?.() === 0 ? {args: ['--no-sandbox']} : {},
      pdf_options: {
        format: 'A4',
        margin: {top: '20mm', bottom: '20mm', left: '18mm', right: '18mm'},
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate:
          '<div style="width:100%;font-size:8px;text-align:center;color:#888;">' +
          '<span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      },
    },
  );

  return dest;
};

// front-matter に Marp のディレクティブを追加する（front-matter がなければ作る）
const withSlideDirectives = (markdown: string) => {
  const directives = SLIDE_DIRECTIVES.join('\n');
  return /^---\r?\n/.test(markdown)
    ? markdown.replace(/^---\r?\n/, `---\n${directives}\n`)
    : `---\n${directives}\n---\n\n${markdown}`;
};

// プレゼンテーション形式の PDF（16:9）を Marp で出力する
const convertSlide = async (mdPath: string) => {
  const dest = mdPath.replace(/\.md$/, '.slide.pdf');
  // 画像などの相対パスを保つため、一時ファイルは元の Markdown と同じ場所に作る
  const tmpPath = join(dirname(mdPath), `.${basename(mdPath, '.md')}.slide.tmp.md`);

  writeFileSync(tmpPath, withSlideDirectives(preprocess(readFileSync(mdPath, 'utf-8'))));
  try {
    const exitCode = await marpCli([
      tmpPath,
      '--pdf',
      '--html',
      '--allow-local-files',
      '--theme-set',
      SLIDE_THEME,
      '-o',
      dest,
    ]);
    if (exitCode !== 0) throw new Error(`marp exited with code ${exitCode}`);
  } finally {
    rmSync(tmpPath, {force: true});
  }

  return dest;
};

const main = async () => {
  // --slide 指定時はプレゼンテーション形式、それ以外は資料形式で出力する
  const args = process.argv.slice(2);
  const isSlide = args.includes('--slide');
  const targets = args.filter(arg => arg !== '--slide').map(arg => resolve(arg));
  const convert = isSlide ? convertSlide : convertDocument;

  if (targets.length === 0) {
    const task = isSlide ? 'doc:slide' : 'doc:pdf';
    console.error(`Markdown ファイルを指定してください (ex: mise run ${task} 00-doc/doc/business-proposal.md)`);
    process.exit(1);
  }

  let failed = 0;
  for (const target of targets) {
    try {
      const dest = await convert(target);
      console.info(`✔ ${relative(ROOT, target)} -> ${relative(ROOT, dest)}`);
    } catch (error) {
      failed++;
      console.error(`✘ ${relative(ROOT, target)}`, error);
    }
  }

  if (failed > 0) process.exit(1);
};

main();

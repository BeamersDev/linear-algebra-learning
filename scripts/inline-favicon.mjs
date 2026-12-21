// Inline dist/favicon.svg into dist/index.html as a data URI so the single-file
// build is self-contained (no extra asset requests).
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const htmlPath = path.join(dist, 'index.html');
const svgPath = path.join(dist, 'favicon.svg');

if (!fs.existsSync(svgPath)) {
  console.log('inline-favicon: no dist/favicon.svg, skipping');
  process.exit(0);
}

const b64 = fs.readFileSync(svgPath).toString('base64');
let html = fs.readFileSync(htmlPath, 'utf8');
const before = html;
html = html.replace(
  /<link rel="icon"[^>]*href="\.\/favicon\.svg"[^>]*>/,
  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64}" />`,
);
if (html !== before) {
  fs.writeFileSync(htmlPath, html);
  console.log('inline-favicon: inlined dist/favicon.svg');
} else {
  console.log('inline-favicon: no icon link found to inline');
}

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const htmlPath = path.join(distDir, 'index.html');
const cssPath = path.join(distDir, 'assets', 'style.css');
const jsPath = path.join(distDir, 'assets', 'app.js');

let html = fs.readFileSync(htmlPath, 'utf8');

// Remove Vite's module/stylesheet tags and replace with file://-safe inline tags
html = html
  .replace(/<script\s+type="module"[^>]*><\/script>\s*/gi, '')
  .replace(/<link\s+rel="stylesheet"[^>]*assets\/[^>]*>\s*/gi, '');

const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';

if (!js) {
  throw new Error('Expected dist/assets/app.js to exist after vite build');
}

// Use replacer functions so $-patterns in minified JS/CSS are inserted literally
if (css) {
  html = html.replace('</head>', () => `    <style>\n${css}\n    </style>\n  </head>`);
}

const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
html = html.replace('</body>', () => `    <script>\n${safeJs}\n    </script>\n  </body>`);

fs.writeFileSync(htmlPath, html, 'utf8');

// Also write a root-level copy pointing to ./public/images/
const rootCopyHtml = html.replace(/\.\/images\//g, './public/images/');
fs.writeFileSync(path.join(root, 'Alif-Groceries.html'), rootCopyHtml, 'utf8');

console.log(
  `Standalone local build ready:\n  - dist/index.html (${Math.round(html.length / 1024)} KB)\n  - Alif-Groceries.html (${Math.round(rootCopyHtml.length / 1024)} KB)`
);

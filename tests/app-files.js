/* Writes the list of game files into sw.js, with a fingerprint for each, so devices know when there is something new.
   Run before every release: node tests/app-files.js        CHECK=1 only checks that the list is up to date. */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), R = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), app = JSON.parse(fs.readFileSync(path.join(R, 'manifest.webmanifest'), 'utf8'));
const list = ['index.html', ...Array.from(html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^":]+)"/g), m => m[1]), 'lib/pdf.min.js', 'lib/pdf.worker.min.js', ...app.icons.map(i => i.src)];
const files = {}; [...new Set(list)].forEach(f => { files[f] = createHash('sha256').update(fs.readFileSync(path.join(R, f))).digest('hex').slice(0, 16); });
const old = fs.readFileSync(path.join(R, 'sw.js'), 'utf8'), v = createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 10);
const now = old.replace(/const FILES = \{[^}]*\};/, () => `const FILES = {\n${Object.keys(files).map(f => `  '${f}': '${files[f]}'`).join(',\n')}\n};`).replace(/const VERSION = '[^']*';/, `const VERSION = '${v}';`);
if (now === old) console.log(`ok   ${Object.keys(files).length} files, version ${v}: up to date`);
else if (process.env.CHECK) { console.log('BAD  sw.js is out of date. Run: node tests/app-files.js'); process.exit(1); }
else { fs.writeFileSync(path.join(R, 'sw.js'), now); console.log(`ok   wrote ${Object.keys(files).length} files, version ${v}`); }

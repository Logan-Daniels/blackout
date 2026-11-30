// Puts the publishable site together in one folder: the front end, the data the build just wrote,
// and the frozen 2026 World Cup edition at /world-cup-2026/.
//   node pipeline/assemble.mjs dist
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] || 'dist');
const copy = (from, to, skip = () => false) => {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const a = path.join(from, f), b = path.join(to, f);
    if (skip(a)) continue;
    if (fs.statSync(a).isDirectory()) copy(a, b, skip); else fs.copyFileSync(a, b);
  }
};
copy('site', out, a => a === path.join('site', 'data')); // data comes from the build, not the source folder
copy('legacy/world-cup-2026', path.join(out, 'world-cup-2026'));
// cache-busting: GitHub Pages lets browsers keep files for ten minutes, so every reference to a
// script or stylesheet gets ?v=<hash of the front end>, and a deploy never mixes old and new code
const crypto = await import('node:crypto');
const hash = crypto.createHash('sha1');
for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join('site', d)).sort()) hash.update(fs.readFileSync(path.join('site', d, f)));
const v = hash.digest('hex').slice(0, 10);
for (const f of fs.readdirSync(path.join(out, 'js'))) {
  const p2 = path.join(out, 'js', f);
  fs.writeFileSync(p2, fs.readFileSync(p2, 'utf8').replace(/(from\s+'\.\/[\w-]+\.js)'/g, `$1?v=${v}'`));
}
const ix = path.join(out, 'index.html');
fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/(href="css\/app\.css|src="js\/main\.js)"/g, `$1?v=${v}"`));
fs.writeFileSync(path.join(out, 'CNAME'), 'blackout.logan-daniels.com\n');
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('assembled', out);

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
fs.writeFileSync(path.join(out, 'CNAME'), 'blackout.logan-daniels.com\n');
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('assembled', out);

// Inlines the built CSS and JS from ./dist into one HTML file that opens
// directly in Chrome (double-click, no server needed).
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
let html = await readFile(join(dist, 'index.html'), 'utf8');

const scripts = [...html.matchAll(/<script type="module" crossorigin src="([^"]+)"><\/script>/g)];
const styles = [...html.matchAll(/<link rel="stylesheet" crossorigin href="([^"]+)">/g)];
if (scripts.length === 0) throw new Error('No built script found in dist/index.html. Run "npm run build" first.');

for (const [tag, href] of styles) {
  const css = await readFile(join(dist, href), 'utf8');
  html = html.replace(tag, () => `<style>\n${css}\n</style>`);
}
for (const [tag, src] of scripts) {
  // Escape any closing script tag inside the bundle so the HTML stays valid.
  const js = (await readFile(join(dist, src), 'utf8')).replace(/<\/script/gi, '<\\/script');
  html = html.replace(tag, () => `<script type="module">\n${js}\n</script>`);
}

const out = join(root, 'packet-journey-standalone.html');
await writeFile(out, html);
console.log(`Wrote ${out}`);

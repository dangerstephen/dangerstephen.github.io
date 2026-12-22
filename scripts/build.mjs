// npm run build   writes assets/app.js and assets/styles.css
import { build } from 'esbuild';
import { copyFileSync } from 'node:fs';

copyFileSync('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', 'assets/figtree.woff2');
copyFileSync('node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2', 'assets/outfit.woff2');
await build({
  entryPoints: ['src/app.jsx'],
  outfile: 'assets/app.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  jsxFactory: 'h',
  jsxFragment: 'Fragment',
});
await build({ entryPoints: ['src/styles/index.css'], outfile: 'assets/styles.css', minify: true, bundle: true, external: ['*.woff2'] });

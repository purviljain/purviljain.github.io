import { cp, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Copies the pre-existing static site into dist/legacy after `astro build`.
 * Reads the parent repo only. Does not modify, move, or delete any source file.
 */
const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(siteRoot, '..');
const destRoot = path.join(siteRoot, 'dist', 'legacy');
const SKIP = new Set(['node_modules', '.git', 'site', '.github', 'dist', '.DS_Store']);

async function copyFiltered(src, dest) {
  const entries = await readdir(src, { withFileTypes: true });
  await mkdir(dest, { recursive: true });
  for (const entry of entries) {
    if (SKIP.has(entry.name) || entry.name === '.DS_Store') continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyFiltered(from, to);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

await copyFiltered(repoRoot, destRoot);
console.log(`Legacy site copied to ${destRoot}`);

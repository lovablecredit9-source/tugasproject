import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';

const targetRoot = resolve(process.argv[2] || 'public');
const source = new URL(process.argv[3] || 'https://tugasproject.lovable.app');
if (!['http:', 'https:'].includes(source.protocol)) throw new Error('Sumber harus HTTP/HTTPS.');
const pointers = [];
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.name.endsWith('.asset.json')) pointers.push(path);
  }
}
await collect('src/assets');
for (const path of pointers) {
  const pointer = JSON.parse(await readFile(path, 'utf8'));
  if (!pointer.url?.startsWith('/__l5e/assets-v1/')) throw new Error(`Jalur aset tidak valid: ${path}`);
  const destination = resolve(targetRoot, '.' + pointer.url);
  if (!destination.startsWith(targetRoot + '/')) throw new Error(`Jalur di luar tujuan: ${path}`);
  const response = await fetch(new URL(pointer.url, source));
  if (!response.ok) throw new Error(`Gagal mengunduh ${path}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== pointer.size) throw new Error(`Ukuran gambar tidak sesuai: ${path}`);
  if (!response.headers.get('content-type')?.startsWith('image/')) throw new Error(`Bukan gambar: ${path}`);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
  console.log(`${path}: ${bytes.byteLength} byte`);
}
console.log(`Selesai: ${pointers.length} gambar di ${targetRoot}`);

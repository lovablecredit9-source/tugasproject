import { cp, readdir, access, mkdir, writeFile, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
// Run after the regular build; flatten only the static client output.
await access("dist/client/index.html");
for (const entry of await readdir("dist/client"))
  await cp(join("dist/client", entry), join("dist", entry), { recursive: true });
// Materialize official CDN images into the offline Android web bundle.
async function assets(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await assets(path);
    else if (entry.name.endsWith(".asset.json")) {
      const pointer = JSON.parse(await readFile(path, "utf8"));
      const response = await fetch(
        "https://id-preview--b6be5c5d-5b75-461e-9593-8e02fb2865cd.lovable.app" + pointer.url,
      );
      if (!response.ok)
        throw new Error(`Gagal mengunduh ${pointer.original_filename}: ${response.status}`);
      const target = join("dist", pointer.url);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, new Uint8Array(await response.arrayBuffer()));
    }
  }
}
await assets("src/assets");
console.log("Aset web Android disiapkan di dist. Jalankan npx cap sync android.");

import { readFile, readdir, mkdir, writeFile, cp, access } from "node:fs/promises";
import { join, dirname } from "node:path";

// Fallback packaging only: capture the already-compiled local preview without
// running or replacing the hosted production build. Do not ship as release.
const origin = "http://localhost:8080";
const output = "dist";
try {
  await access("dist/client/index.html");
  throw new Error("Production output exists: use prepare-android.mjs instead.");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const written = new Set();
async function save(path, bytes) {
  const target = join(output, path.replace(/^\//, ""));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
}
async function download(path) {
  if (written.has(path)) return;
  const response = await fetch(new URL(path, origin));
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  await save(path.split("?")[0], new Uint8Array(await response.arrayBuffer()));
  written.add(path);
}
const current = (await readFile(".oj-cache/v1/start-bundle/current", "utf8")).trim();
const manifest = JSON.parse(await readFile(join(".oj-cache/v1/start-bundle", current, "manifest.json"), "utf8"));
for (const file of Object.keys(manifest.files)) await download(`/@oj-start/${file}`);
// Redirect lazy compilation to its already-compiled chunks; never contact the
// development server from an installed APK. Generated chunks remain untouched.
const lazyChunks = {};
for (const file of Object.keys(manifest.files)) {
  const code = await readFile(join(output, "@oj-start", file), "utf8");
  const id = code.match(/createModuleHotContext\("([^"\n]+\?rolldown-lazy=1)"\)/)?.[1];
  const chunk = code.match(/import\("\.\/([^"\n]+)"\);?\s*$/)?.[1];
  if (id && chunk) lazyChunks[id] = `/@oj-start/${chunk}`;
}
const runtime = Object.keys(manifest.files).find((file) => file.startsWith("rolldown-runtime-"));
if (!runtime) throw new Error("Compiled runtime is missing.");
await save("android-bootstrap.js", `import "/@oj-start/${runtime}";
const chunks = ${JSON.stringify(lazyChunks)};
globalThis.__rolldown_runtime__.loadLazyChunk = async (id) => {
  const chunk = chunks[id] ?? chunks[id.replace(${JSON.stringify(process.cwd() + "/")}, "")];
  if (!chunk) throw new Error("Missing packaged module: " + id);
  return import(chunk);
};
await import("/@oj-start/${manifest.entry}");
`);
written.add("/android-bootstrap.js");
for (const route of ["/", "/peta", "/prestasi", "/materi", "/profil"]) {
  const response = await fetch(new URL(route, origin));
  if (!response.ok) throw new Error(`Page ${route}: ${response.status}`);
  let html = await response.text();
  // No development socket or reload transport in the installed app.
  html = html.replace(/<script\b[^>]*src="\/@oj-start\/live-reload[^>]*><\/script>/g, "");
  html = html.replace(/(<script\b[^>]*src=")\/@oj-start\/client-entry.js("[^>]*>)/g, "$1/android-bootstrap.js$2");
  for (const match of html.matchAll(/(?:src|href)="(\/[^"<>]+)"/g)) {
    const path = match[1]?.replaceAll("&amp;", "&");
    if (path && !["/", "/peta", "/prestasi", "/materi", "/profil"].includes(path)) await download(path);
  }
  // Preserve the chosen typeface offline, without changing source or design.
  for (const match of html.matchAll(/href="(https:\/\/fonts.googleapis.com\/[^"<>]+)"/g)) {
    const url = match[1]?.replaceAll("&amp;", "&");
    if (!url) continue;
    const fonts = await fetch(url);
    if (!fonts.ok) throw new Error(`Fonts: ${fonts.status}`);
    let css = await fonts.text();
    for (const font of css.matchAll(/url\((https:\/\/fonts.gstatic.com\/[^)]+)\)/g)) {
      const fontUrl = font[1];
      if (!fontUrl) continue;
      const path = `/android-fonts/${new URL(fontUrl).pathname.split("/").pop()}`;
      const asset = await fetch(fontUrl);
      if (!asset.ok) throw new Error(`Font: ${asset.status}`);
      await save(path, new Uint8Array(await asset.arrayBuffer()));
      css = css.replaceAll(fontUrl, path);
    }
    await save("android-fonts.css", css);
    html = html.replace(match[1], "/android-fonts.css");
  }
  await save(route === "/" ? "index.html" : `${route.slice(1)}/index.html`, html);
}
async function pointers(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await pointers(path);
    else if (entry.name.endsWith(".asset.json")) {
      const pointer = JSON.parse(await readFile(path, "utf8"));
      await download(pointer.url);
    }
  }
}
await pointers("src/assets");
await cp("public", output, { recursive: true });
await save("android-package.json", JSON.stringify({
  mode: "debug-local-compiled-snapshot",
  productionBuild: false,
  capturedAt: new Date().toISOString(),
  routes: ["/", "/peta", "/prestasi", "/materi", "/profil"],
}, null, 2));
console.log("Snapshot Android debug mandiri siap. Ini bukan keluaran production/release.");
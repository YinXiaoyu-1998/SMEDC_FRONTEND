import { PNG } from "pngjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const root = resolve(fileURLToPath(import.meta.url), "../..");
export const theme = JSON.parse(
  readFileSync(resolve(root, "design/theme.json"), "utf8"),
);
const rgb = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
function luminance(hex) {
  const [r, g, b] = rgb(hex)
    .map((x) => x / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function checkRoles(colors) {
  for (const [a, b, min] of [
    ["text", "bg", 4.5],
    ["text-muted", "surface-muted", 4.5],
    ["accent-contrast", "accent", 4.5],
    ["accent-contrast", "accent-strong", 4.5],
    ["focus", "surface", 3],
    ["input-border", "surface", 3],
    ...["accent", "success", "info", "warning", "danger"].map((k) => [
      k,
      k + "-soft",
      4.5,
    ]),
  ]) {
    const [x, y] = [luminance(colors[a]), luminance(colors[b])].sort(
      (a, b) => a - b,
    );
    if ((y + 0.05) / (x + 0.05) < min)
      throw Error(a + " / " + b + " contrast below " + min);
  }
}
function cssBlock(selector, entries) {
  return (
    selector +
    " {\n" +
    Object.entries(entries)
      .map(([k, v]) => "  --" + k + ": " + v + ";")
      .join("\n") +
    "\n}\n"
  );
}
export function css() {
  const rules = Object.entries(theme.roles).map(([mode, colors]) => {
    checkRoles(colors);
    return cssBlock(
      mode === "light" ? ":root" : '[data-scheme="dark"]',
      Object.fromEntries(
        Object.entries(colors).map(([k, v]) => ["color-" + k, v]),
      ),
    );
  });
  const aliases = Object.fromEntries(
    Object.entries(theme.agent).map(([k, v]) => [k, "var(--" + v + ")"]),
  );
  return (
    rules.join("") +
    cssBlock(":root", {
      ...theme.metrics,
      ...aliases,
      "brand-orange": theme.brand.orange,
      "brand-amber": theme.brand.amber,
    }) +
    cssBlock('[data-density="compact"]', theme.compact)
  );
}
// Hue-independent gradient map. Preserve the source alpha mask and neutral details.
export function mark() {
  const raw = readFileSync(resolve(root, "public/brand/smedc-seahorse.png"));
  const image = PNG.sync.read(raw);
  const stops = theme.brand.mark.map(rgb);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    if (!d[i + 3] || Math.max(r, g, b) - Math.min(r, g, b) < 9) continue;
    const t = Math.min(
      stops.length - 1.0001,
      ((0.21 * r + 0.59 * g + 0.2 * b) / 255) * (stops.length - 1),
    );
    const n = Math.floor(t);
    for (let c = 0; c < 3; c++)
      d[i + c] = Math.round(
        stops[n][c] + (stops[n + 1][c] - stops[n][c]) * (t - n),
      );
  }
  return PNG.sync.write(image);
}
// Keep square app icon variants transparent and center the original silhouette.
function icon(master, size) {
  const src = PNG.sync.read(master);
  const out = new PNG({ width: size, height: size });
  const ratio = src.height / size,
    pad = (src.height - src.width) / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0];
      let opacity = 0;
      for (let sy = Math.floor(y * ratio); sy < (y + 1) * ratio; sy++) {
        for (
          let sx = Math.floor(x * ratio - pad);
          sx < (x + 1) * ratio - pad;
          sx++
        ) {
          if (sx < 0 || sx >= src.width || sy >= src.height) continue;
          const dx =
            Math.min(sx + 1, (x + 1) * ratio - pad) -
            Math.max(sx, x * ratio - pad);
          const dy =
            Math.min(sy + 1, (y + 1) * ratio) - Math.max(sy, y * ratio);
          const index = 4 * (sy * src.width + sx);
          const weight = dx * dy * src.data[index + 3];
          for (let k = 0; k < 3; k++) sum[k] += src.data[index + k] * weight;
          opacity += weight;
        }
      }
      const i = 4 * (y * size + x);
      for (let k = 0; k < 3; k++)
        out.data[i + k] = Math.round(sum[k] / (opacity || 1));
      out.data[i + 3] = Math.round(opacity / (ratio * ratio));
    }
  return PNG.sync.write(out);
}
export function exportKit(dir) {
  mkdirSync(dir, { recursive: true });
  const files = {
    "seahorse.png": mark(),
    "theme.css": css(),
    "theme.json": JSON.stringify(theme, null, 2),
  };
  for (const size of [16, 24, 32, 40, 64, 96, 180]) {
    files["icon-" + size + ".png"] = icon(files["seahorse.png"], size);
  }
  const manifest = { version: theme.version, sha256: {} };
  for (const [name, data] of Object.entries(files)) {
    writeFileSync(resolve(dir, name), data);
    manifest.sha256[name] = createHash("sha256").update(data).digest("hex");
  }
  writeFileSync(
    resolve(dir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  exportKit(resolve(root, "dist-review/kit"));

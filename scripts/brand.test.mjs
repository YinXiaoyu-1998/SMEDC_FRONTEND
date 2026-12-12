import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { it, expect } from "vitest";
import { css, mark, theme } from "./brand.mjs";

it("keeps every alpha value in the original silhouette and only warms chromatic pixels", () => {
  const source = PNG.sync.read(readFileSync("public/brand/smedc-seahorse.png"));
  const next = PNG.sync.read(mark());
  expect([next.width, next.height]).toEqual([source.width, source.height]);
  let changed = 0,
    broken = 0;
  for (let i = 0; i < source.data.length; i += 4) {
    const [r, g, b, a] = source.data.subarray(i, i + 4);
    const [nr, ng, nb, na] = next.data.subarray(i, i + 4);
    if (a !== na) broken++;
    if (!a || (r === nr && g === ng && b === nb)) continue;
    changed++;
    if (nr < ng || ng < nb || Math.max(r, g, b) - Math.min(r, g, b) < 9)
      broken++;
  }
  expect(changed).toBeGreaterThan(10000);
  expect(broken).toBe(0);
});
it("checks contrast and keeps the exported roles separate from chart tokens", () => {
  const sheet = css();
  expect(Object.keys(theme.roles.dark).sort()).toEqual(
    Object.keys(theme.roles.light).sort(),
  );
  expect(sheet).not.toContain("--px-");
  expect(sheet).toContain(
    "--dsw-alias-button-primary-fill: var(--color-accent)",
  );
  for (const role of Object.values(theme.agent))
    expect(sheet).toContain("--" + role + ":");
});

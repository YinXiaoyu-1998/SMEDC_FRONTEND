import { build } from "vite";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { exportKit, theme } from "./brand.mjs";

const read = (p) => readFileSync(p, "utf8");
const out = resolve("dist-review");
const workspace = process.argv[2];
const digest = (b) => createHash("sha256").update(b).digest("hex");
await build({
  publicDir: false,
  build: { outDir: out, rollupOptions: { input: "review.html" } },
});
exportKit(join(out, "kit"));
copyFileSync("public/brand/smedc-seahorse.png", join(out, "kit/original.png"));
mkdirSync(join(out, "brand"), { recursive: true });
copyFileSync(
  join(out, "kit/seahorse.png"),
  join(out, "brand/smedc-seahorse.png"),
);
const data = {
  version: theme.version,
  reports: [],
  agent: false,
  extras: false,
  landing: false,
  pdf: false,
};
const extraDir = process.argv[3];
if (extraDir) {
  const dir = join(out, "examples");
  mkdirSync(dir);
  for (const variant of ["", "-original"]) {
    for (const name of ["mail", "ledger", "cost"]) {
      const file = name + variant + ".html";
      copyFileSync(join(extraDir, file), join(dir, file));
    }
    for (const name of ["review", "cost"]) {
      const base = name + variant;
      copyFileSync(join(extraDir, base + ".xlsx"), join(dir, base + ".xlsx"));
      copyFileSync(
        join(extraDir, base, name === "review" ? "preview-1.png" : "costs.png"),
        join(dir, base + ".png"),
      );
    }
  }
  copyFileSync(join(extraDir, "ledger.xlsx"), join(dir, "ledger.xlsx"));
  data.extras = true;
  if (existsSync(join(extraDir, "landing.html"))) {
    copyFileSync(join(extraDir, "landing.html"), join(dir, "landing.html"));
    data.landing = true;
  }
  if (existsSync(join(extraDir, "ledger.pdf"))) {
    for (const suffix of [".pdf", "-original.pdf", "-original.xlsx"])
      copyFileSync(
        join(extraDir, "ledger" + suffix),
        join(dir, "ledger" + suffix),
      );
    data.pdf = true;
  }
}
if (workspace) {
  const root = resolve(workspace);
  const companion = join(
    root,
    "smedc-companion-skills/skills/smedc-business-analysis",
  );
  const tmp = mkdtempSync(join(tmpdir(), "smedc-fixture-"));
  const mark = readFileSync(join(out, "kit/seahorse.png")).toString("base64");
  const oldMark = readFileSync(
    join(companion, "assets/weekly/smedc-seahorse.png"),
  ).toString("base64");
  const surface =
    `:root{--review-accent:${theme.roles.light.accent};--review-soft:${theme.roles.light["accent-soft"]};--review-ink:${theme.brand.ink};}` +
    read("design/report.css").replace("@@MARK@@", mark);
  try {
    for (const [kind, bundle] of [
      ["weekly", "weekly"],
      ["monthly", "monthly"],
      ["business", "diagnosis"],
    ]) {
      const dir = join(tmp, kind);
      mkdirSync(dir);
      const target = join(dir, "report.html");
      const run = (args) =>
        execFileSync("python3", args, {
          cwd: companion,
          env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
        });
      run([
        "scripts/profile_" + kind + "_data.py",
        "--bundle",
        "tests/fixtures/" + bundle + "_bundle.json",
        "--output-dir",
        dir,
      ]);
      run([
        "scripts/generate_" + kind + "_report_html.py",
        "--input-dir",
        dir,
        "--report",
        target,
      ]);
      const original = read(target);
      if (kind !== "business" && !original.includes(oldMark))
        throw Error("Unexpected report mark");
      const style = "<style>" + surface + "</style>";
      const updated = original
        .replaceAll(oldMark, mark)
        .replace("</head>", style + "</head>");
      if (updated.replace(style, "").replaceAll(mark, oldMark) !== original)
        throw Error("Report drift");
      writeFileSync(join(out, kind + "-original.html"), original);
      writeFileSync(join(out, kind + "-candidate.html"), updated);
      data.reports.push({
        kind,
        original: digest(original),
        candidate: digest(updated),
      });
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const ui = join(root, "SMEDC_AGENT/packages/client/ui-primitives/src");
  // Compile the actual client button against its alias API in a temporary build only.
  const scratch = mkdtempSync(resolve("node_modules/brand-fixture-"));
  try {
    for (const name of ["Button.tsx", "Button.module.css"])
      copyFileSync(join(ui, name), join(scratch, name));
    writeFileSync(join(scratch, "index.html"), read("design/agent.html"));
    writeFileSync(join(scratch, "main.jsx"), read("design/agent.jsx"));
    await build({
      root: scratch,
      configFile: false,
      publicDir: false,
      base: "./",
      esbuild: { jsx: "automatic" },
      build: { outDir: join(out, "agent"), emptyOutDir: true },
    });
    data.agent = true;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
writeFileSync(join(out, "samples.json"), JSON.stringify(data, null, 2));

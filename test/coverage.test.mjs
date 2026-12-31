// brand-coverage against a made-up surface. The tool needs the @bdelanghe/brand
// peer, which this repo does not install, so it runs as a copy beside a made-up
// one that holds a single token.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "brand-coverage-"));
after(() => rmSync(root, { recursive: true, force: true }));

for (const file of ["coverage.mjs", "brand-root.mjs"]) copyFileSync(join("tools", file), join(root, file));
const brand = join(root, "node_modules", "@bdelanghe", "brand");
mkdirSync(join(brand, "tokens"), { recursive: true });
writeFileSync(join(brand, "package.json"), '{ "name": "@bdelanghe/brand", "version": "0.0.0" }\n');
writeFileSync(join(brand, "tokens", "tokens.css"), ":root {\n  --bs-color-forest: #0c5a42;\n}\n");

// A surface with one raw colour that is not a token.
const site = join(root, "site");
mkdirSync(site);
writeFileSync(join(site, "site.css"), "a { color: #123456; }\n");

const coverage = (...args) =>
  spawnSync(process.execPath, [join(root, "coverage.mjs"), ...args], { encoding: "utf8" });
const scanned = (...args) => JSON.parse(coverage(...args, "--json").stdout).results.map((r) => r.dir);

test("a surface named before the flags is the one gated", () => {
  const run = coverage(site, "--check");
  assert.equal(run.status, 1, run.stderr);
  assert.match(run.stdout, /site\.css:1 {2}#123456/);
});

test("every named surface is scanned, and the --comp file is not one", () => {
  assert.deepEqual(scanned(site), [site]);
  assert.deepEqual(scanned(site, "--comp", join(site, "site.css")), [site]);
});

test("a surface that is not there is an error, not full coverage", () => {
  const missing = join(root, "missing");
  const run = coverage("--check", missing);
  assert.equal(run.status, 2, run.stderr);
  assert.ok(run.stderr.includes(missing));
});

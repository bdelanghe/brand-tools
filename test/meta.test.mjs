// brand-meta against made-up pages. The tool imports only node modules, so it
// can run here; the other tools need the @bdelanghe/brand peer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TITLE = "<title>Made-up page</title>";
const DESCRIPTION = '<meta name="description" content="A made-up page.">';

// Every required tag, in a form the tool accepts.
const GOOD = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
${TITLE}
${DESCRIPTION}
<meta property="og:title" content="Made-up page">
<meta property="og:description" content="A made-up page.">
<meta property="og:image" content="https://example.com/card.png">
</head>
<body><main><h1>Made-up page</h1></main></body>
</html>
`;

function meta(t, html, ...flags) {
  const dir = mkdtempSync(join(tmpdir(), "brand-meta-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, "index.html"), html);
  return spawnSync(process.execPath, ["tools/meta.mjs", ...flags, dir], { encoding: "utf8" });
}

test("--check fails on a missing required tag, with and without --json", (t) => {
  const bad = GOOD.replace(TITLE, "");
  for (const flags of [["--check"], ["--check", "--json"]]) {
    assert.equal(meta(t, GOOD, ...flags).status, 0, `${flags.join(" ")}: the good page must pass`);
    const run = meta(t, bad, ...flags);
    assert.equal(run.status, 1, `${flags.join(" ")}: a page without a title must fail`);
    assert.match(run.stderr, /1 required tag\(s\) missing/);
  }
});

test("a description counts with its attributes in either order", (t) => {
  const swapped = GOOD.replace(DESCRIPTION, '<meta content="A made-up page." name="description">');
  assert.equal(meta(t, swapped, "--check").status, 0, "content before name is the same tag");

  const without = meta(t, GOOD.replace(DESCRIPTION, ""), "--check");
  assert.equal(without.status, 1, "another tag's content must not count as the description");
});

test("--check --json still prints the whole report when it fails", (t) => {
  const run = meta(t, GOOD.replace(TITLE, ""), "--check", "--json");
  assert.equal(JSON.parse(run.stdout)[0].pages[0].checks.title, false);
});

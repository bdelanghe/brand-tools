// Locate the INSTALLED @bdelanghe/brand package.
//
// These scripts used to live inside the brand repo, where `join(here, "..")`
// happened to be brand's root. Extracted into their own package that points at
// this package instead, so the root has to be resolved rather than assumed.
//
// brand exports "./package.json" precisely so a consumer can find it, so this
// depends on brand's public surface rather than on where npm chose to put it —
// and every existing `join(brandRoot, "tokens", "tokens.css")` in these tools
// keeps working unchanged.
//
// brand is a PEER dependency: these tools check whatever brand version the
// consumer installed, rather than dragging in one of their own. That makes "not
// installed" a reachable state, so it gets a real message instead of a module
// loader stack trace.
import { createRequire } from "node:module";
import { dirname } from "node:path";

export const brandRoot = (() => {
  try {
    return dirname(createRequire(import.meta.url).resolve("@bdelanghe/brand/package.json"));
  } catch {
    console.error(
      "@bdelanghe/brand-tools: cannot find @bdelanghe/brand.\n" +
        "  These tools analyse that package's tokens and content, and declare it as a\n" +
        "  peer dependency — install it alongside them:\n\n" +
        "    npm i -D @bdelanghe/brand @bdelanghe/brand-tools\n",
    );
    process.exit(1);
  }
})();

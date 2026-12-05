import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("README uses hyphens, not em dashes", () => {
  const lines = readFileSync("README.md", "utf8").split("\n");
  const hits = lines.flatMap((line, index) =>
    line.includes("\u2014") ? [`README.md:${index + 1}`] : [],
  );
  assert.equal(hits.length, 0, `Use a hyphen (-), not an em dash.\n${hits.join("\n")}`);
});

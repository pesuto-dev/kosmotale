import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const roots = ["app", "components", "demo", "lib", "scripts", "tests"];
const decl = /^(?:export )?function (add|sub|scale|hypot)\b/gm;
const owner = "lib/coords.ts";

function files(dir: string, out: string[]) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, out);
    else if (name.endsWith(".ts") || name.endsWith(".tsx")) out.push(path);
  }
  return out;
}

test("Vec add, sub, scale, and hypot live only in lib/coords.ts", () => {
  const hits: string[] = [];
  for (const root of roots) {
    for (const file of files(root, [])) {
      const rel = file.split("\\").join("/");
      if (rel === owner) continue;
      const src = readFileSync(file, "utf8");
      for (const match of src.matchAll(decl)) {
        hits.push(`${rel}: function ${match[1]}`);
      }
    }
  }
  assert.equal(
    hits.length,
    0,
    `Import add, sub, scale, and hypot from lib/coords.ts. Do not copy them.\n${hits.join("\n")}`,
  );
});

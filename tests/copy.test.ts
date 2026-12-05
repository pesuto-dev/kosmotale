import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { INITIAL_JD } from "../lib/constants";
import { formatSimDate } from "../lib/format";
import { setLang } from "../lib/lang";

const BCE_JD = 1721133.5;

test("sim dates stay bilingual through formatSimDate", () => {
  setLang("nl");
  assert.equal(formatSimDate(INITIAL_JD), "26 september 2026");
  assert.equal(formatSimDate(BCE_JD), "17 maart 1 v.Chr.");
  setLang("en");
  assert.equal(formatSimDate(INITIAL_JD), "September 26, 2026");
  assert.equal(formatSimDate(BCE_JD), "March 17, 1 BCE");
});

test("lib/constants.ts is not a second copy of UI strings", () => {
  const src = readFileSync("lib/constants.ts", "utf8");
  for (const banned of ["formatDutchDate", "REALM_LABEL", "KIND_LABEL", "januari", "Zonnestelsel"]) {
    assert.equal(
      src.includes(banned),
      false,
      `Use formatSimDate and copy() from lib/messages.ts. Do not put "${banned}" back in lib/constants.ts.`,
    );
  }
});

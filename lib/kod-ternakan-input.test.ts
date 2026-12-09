import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_KOD, parseKodTernakan } from "./kod-ternakan-input.ts";

test("normalises case and spaces", () =>
  assert.deepEqual(parseKodTernakan("  cow-27-0456 "), { ok: true, value: "COW-27-0456" }));

test("blank clears", () => {
  assert.deepEqual(parseKodTernakan(""), { ok: true, value: null });
  assert.deepEqual(parseKodTernakan("   "), { ok: true, value: null });
});

test("accepts exactly MAX_KOD characters", () =>
  assert.deepEqual(parseKodTernakan("A".repeat(MAX_KOD)), { ok: true, value: "A".repeat(MAX_KOD) }));

test("rejects bad characters, leading dash, overlong, non-string", () => {
  for (const bad of ["COW 27", "-COW", "COW_1", "A".repeat(31), 123, null]) {
    assert.equal(parseKodTernakan(bad).ok, false, String(bad));
  }
});

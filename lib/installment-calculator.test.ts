import { test } from "node:test";
import assert from "node:assert/strict";
import { daysUntil } from "./installment-calculator.ts";

test("daysUntil counts calendar days, ignoring the time of day", () => {
  const target = new Date(2027, 4, 1); // 1 Mei 2027
  assert.equal(daysUntil(target, new Date(2027, 3, 30, 23, 59)), 1);
  assert.equal(daysUntil(target, new Date(2027, 3, 1, 0, 1)), 30);
  assert.equal(daysUntil(target, new Date(2026, 9, 31, 18, 30)), 182);
});

test("daysUntil is 0 on the deadline day and negative after it", () => {
  const target = new Date(2027, 4, 1);
  assert.equal(daysUntil(target, new Date(2027, 4, 1, 12, 0)), 0);
  assert.equal(daysUntil(target, new Date(2027, 4, 2, 0, 5)), -1);
});

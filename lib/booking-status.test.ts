import { test } from "node:test";
import assert from "node:assert/strict";
import { canCancel, nextStatus, planRelease } from "./booking-status.ts";

test("nextStatus walks the chain one step at a time", () => {
  assert.equal(nextStatus("DITERIMA"), "BAYARAN_DITERIMA");
  assert.equal(nextStatus("BAYARAN_DITERIMA"), "PENYEDIAAN_TERNAKAN");
  assert.equal(nextStatus("PENYEDIAAN_TERNAKAN"), "HARI_KORBAN");
  assert.equal(nextStatus("HARI_KORBAN"), "SELESAI");
});

test("nextStatus returns null at the end of the chain and for cancelled bookings", () => {
  assert.equal(nextStatus("SELESAI"), null);
  assert.equal(nextStatus("DIBATALKAN"), null);
});

test("canCancel is false only for SELESAI and DIBATALKAN", () => {
  assert.equal(canCancel("DITERIMA"), true);
  assert.equal(canCancel("HARI_KORBAN"), true);
  assert.equal(canCancel("SELESAI"), false);
  assert.equal(canCancel("DIBATALKAN"), false);
});

test("planRelease sums bahagian per ternakan", () => {
  const plan = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "DIBUKA" },
    { ternakanId: "t2", bilanganBahagian: 2, ternakanStatus: "PENUH" },
    { ternakanId: "t1", bilanganBahagian: 1, ternakanStatus: "DIBUKA" },
  ]);
  assert.equal(plan.ok, true);
  if (plan.ok) {
    assert.deepEqual([...plan.perTernakan], [
      ["t1", 4],
      ["t2", 2],
    ]);
  }
});

test("planRelease refuses when a slot is already allocated to a real animal", () => {
  const plan = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "DIPERUNTUKKAN" },
  ]);
  assert.deepEqual(plan, { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" });
  const done = planRelease([
    { ternakanId: "t1", bilanganBahagian: 3, ternakanStatus: "SELESAI" },
  ]);
  assert.deepEqual(done, { ok: false, reason: "TERNAKAN_DIPERUNTUKKAN" });
});

test("planRelease of a booking with no allocations is an empty, ok plan", () => {
  const plan = planRelease([]);
  assert.equal(plan.ok, true);
  if (plan.ok) assert.equal(plan.perTernakan.size, 0);
});

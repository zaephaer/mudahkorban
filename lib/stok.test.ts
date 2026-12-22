import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStokEkor, ringkasanStok, stokAwam, type SlotStok } from "./stok.ts";

const s = (terjual: number, status: SlotStok["status"] = "DIBUKA"): SlotStok => ({
  bahagianTerjual: terjual,
  bahagianMaksimum: 7,
  status,
});

test("unlimited stock is always available", () => {
  const r = ringkasanStok(null, 3, [s(7, "PENUH"), s(3)]);
  assert.equal(r.bahagianTersedia, null);
  assert.equal(r.statusBahagian, "MASIH_TERSEDIA");
  assert.equal(r.statusSeekor, "MASIH_TERSEDIA");
});

test("counts open bahagian and unopened lembu", () => {
  const r = ringkasanStok(3, 2, [s(7, "PENUH"), s(3)]);
  assert.equal(r.bahagianTersedia, 4 + 7);
  assert.equal(r.seekorTersedia, 1);
  assert.deepEqual(r.lembuSeparaDitempah, { terjual: 3, maksimum: 7 });
});

test("seekor sold out while bahagian remain", () => {
  const r = ringkasanStok(2, 2, [s(7, "PENUH"), s(5)]);
  assert.equal(r.statusSeekor, "STOK_HABIS");
  assert.equal(r.statusBahagian, "MASIH_TERSEDIA");
  assert.equal(r.bahagianTersedia, 2);
});

test("empty reopened lembu counts for seekor", () => {
  assert.equal(ringkasanStok(1, 1, [s(0)]).seekorTersedia, 1);
});

test("everything full is STOK_HABIS", () => {
  const r = ringkasanStok(1, 1, [s(7, "PENUH")]);
  assert.equal(r.statusBahagian, "STOK_HABIS");
  assert.equal(r.statusSeekor, "STOK_HABIS");
  assert.equal(r.lembuSeparaDitempah, null);
});

test("stock lowered below opened never goes negative", () => {
  assert.equal(ringkasanStok(1, 3, []).seekorTersedia, 0);
});

test("parseStokEkor refuses 0: the minimum is 1 even before any lembu is opened (A6)", () => {
  for (const opened of [0, 1, 5]) assert.equal(parseStokEkor("0", opened).ok, false, String(opened));
  assert.deepEqual(parseStokEkor("0", 0), { ok: false, message: "Stok minimum ialah 1 ekor." });
  assert.deepEqual(parseStokEkor("1", 0), { ok: true, value: 1 });
  assert.deepEqual(parseStokEkor("1", 1), { ok: true, value: 1 });
});

test("parseStokEkor", () => {
  assert.deepEqual(parseStokEkor("  ", 5), { ok: true, value: null });
  assert.deepEqual(parseStokEkor("12", 5), { ok: true, value: 12 });
  assert.deepEqual(parseStokEkor("5", 5), { ok: true, value: 5 });
  for (const bad of ["4", "abc", "-1", "1.5", "10001", "1e3"]) assert.equal(parseStokEkor(bad, 5).ok, false, bad);
});

test("stokAwam keeps statuses but hides exact counts", () => {
  const awam = stokAwam(ringkasanStok(3, 2, [s(7, "PENUH"), s(3)]));
  assert.deepEqual(awam, {
    statusBahagian: "MASIH_TERSEDIA",
    statusSeekor: "MASIH_TERSEDIA",
    lembuSeparaDitempah: { terjual: 3, maksimum: 7 },
    maxBahagian: 6,
    ditutup: false,
  });
  assert.equal("bahagianTersedia" in awam, false);
  assert.equal("seekorTersedia" in awam, false);
});

test("stokAwam caps maxBahagian by remaining stock", () => {
  assert.equal(stokAwam(ringkasanStok(2, 2, [s(7, "PENUH"), s(5)])).maxBahagian, 2);
  assert.equal(stokAwam(ringkasanStok(1, 1, [s(7, "PENUH")])).maxBahagian, 0);
});

test("stokAwam with unlimited stock allows the per-booking maximum", () => {
  assert.equal(stokAwam(ringkasanStok(null, 3, [s(3)])).maxBahagian, 6);
});

test("a closed grade offers nothing even when stock is left", () => {
  for (const r of [ringkasanStok(null, 1, [s(3)]), ringkasanStok(5, 1, [s(3)])]) {
    assert.deepEqual(stokAwam(r, false), {
      statusBahagian: "STOK_HABIS",
      statusSeekor: "STOK_HABIS",
      lembuSeparaDitempah: null,
      maxBahagian: 0,
      ditutup: true,
    });
  }
});

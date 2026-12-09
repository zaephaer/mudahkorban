import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStokEkor, ringkasanStok, type SlotStok } from "./stok.ts";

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

test("parseStokEkor", () => {
  assert.deepEqual(parseStokEkor("  ", 5), { ok: true, value: null });
  assert.deepEqual(parseStokEkor("12", 5), { ok: true, value: 12 });
  assert.deepEqual(parseStokEkor("5", 5), { ok: true, value: 5 });
  for (const bad of ["4", "abc", "-1", "1.5", "10001", "1e3"]) assert.equal(parseStokEkor(bad, 5).ok, false, bad);
});

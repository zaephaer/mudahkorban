import { test } from "node:test";
import assert from "node:assert/strict";
import { formatRM, kiraJumlahHarga, labelTempahan, penjimatanSeekor } from "./harga.ts";

test("bahagian price is harga x n", () => assert.equal(kiraJumlahHarga("BAHAGIAN", 973, 6232, 3), 2919));
test("seekor price is harga ekor regardless of n", () => assert.equal(kiraJumlahHarga("SEEKOR", 891, 5655, 7), 5655));
test("seekor with no harga ekor is null", () => assert.equal(kiraJumlahHarga("SEEKOR", 891, null, 7), null));
test("saving shown for 7 bahagian", () => {
  assert.equal(penjimatanSeekor(891, 5655), 582);
  assert.equal(penjimatanSeekor(1349, 8848), 595);
});
test("formatRM", () => {
  assert.equal(formatRM(5655), "RM 5,655");
  assert.equal(formatRM(891.5), "RM 891.50");
});
test("labelTempahan", () => {
  assert.equal(labelTempahan("SEEKOR", 7), "Seekor (7 bahagian)");
  assert.equal(labelTempahan("BAHAGIAN", 3), "3 bahagian");
});

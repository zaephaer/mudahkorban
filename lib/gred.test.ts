import { test } from "node:test";
import assert from "node:assert/strict";
import { DISCLAIMER_GAMBAR, GRED_LIST, gredByNama, gredBySlug } from "./gred.ts";

test("official 1448H prices per grade", () => {
  assert.deepEqual(GRED_LIST.map((g) => [g.namaGred, g.hargaBahagian, g.hargaEkor]), [
    ["Gred B", 891, 5655], ["Gred A", 973, 6232], ["Super A", 1200, 7818], ["Premium", 1349, 8848],
  ]);
});

test("every grade has its own image", () => {
  assert.equal(new Set(GRED_LIST.map((g) => g.gambar)).size, 4);
});

test("lookups", () => {
  assert.equal(gredBySlug("super-a")?.namaGred, "Super A");
  assert.equal(gredBySlug("x"), undefined);
  assert.equal(gredBySlug(undefined), undefined);
  assert.equal(gredByNama("Premium")?.slug, "premium");
});

test("disclaimer text is exact", () => {
  assert.equal(DISCLAIMER_GAMBAR, "Gambar adalah untuk tujuan ilustrasi sahaja. Rupa dan ciri sebenar ternakan mungkin berbeza.");
});

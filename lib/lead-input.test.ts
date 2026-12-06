import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_CATATAN, normaliseMyPhone, parseLeadInput } from "./lead-input.ts";

const valid = {
  namaPenuh: " Muhammad Hariz ",
  noTelefon: "012-345 6789",
  pakejPilihan: "Gred A",
  pelanBayaran: "Ansuran 5 Bulan",
  catatan: "",
  persetujuanPdpa: true,
};

test("normaliseMyPhone accepts common Malaysian formats", () => {
  assert.equal(normaliseMyPhone("012-3456789"), "0123456789");
  assert.equal(normaliseMyPhone("+60 11-2345 6789"), "01123456789");
  assert.equal(normaliseMyPhone("60123456789"), "0123456789");
  assert.equal(normaliseMyPhone("(07) 217 3333"), "072173333");
});

test("normaliseMyPhone rejects non-numbers and wrong lengths", () => {
  for (const v of ["hello", "", "12345", "0123", "012345678901234", "+1 415 555 0100", "012-abc-6789"]) {
    assert.equal(normaliseMyPhone(v), null, v);
  }
});

test("parseLeadInput accepts a valid lead and normalises it", () => {
  const r = parseLeadInput(valid);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.value.namaPenuh, "Muhammad Hariz");
  assert.equal(r.value.noTelefon, "0123456789");
  assert.equal(r.value.catatan, undefined);
});

test("parseLeadInput requires PDPA consent", () => {
  assert.equal(parseLeadInput({ ...valid, persetujuanPdpa: false }).ok, false);
  assert.equal(parseLeadInput({ ...valid, persetujuanPdpa: "true" }).ok, false);
});

test("parseLeadInput rejects values outside the form's options", () => {
  assert.equal(parseLeadInput({ ...valid, pakejPilihan: "Gred Z" }).ok, false);
  assert.equal(parseLeadInput({ ...valid, pelanBayaran: "Ansuran 0 Bulan" }).ok, false);
  assert.equal(parseLeadInput({ ...valid, pelanBayaran: "Ansuran 13 Bulan" }).ok, false);
  assert.equal(parseLeadInput({ ...valid, pelanBayaran: "Bayaran Penuh 100%" }).ok, true);
});

test("parseLeadInput rejects blank or oversized text", () => {
  assert.equal(parseLeadInput({ ...valid, namaPenuh: "   " }).ok, false);
  assert.equal(parseLeadInput({ ...valid, namaPenuh: "x".repeat(101) }).ok, false);
  assert.equal(parseLeadInput({ ...valid, catatan: "x".repeat(MAX_CATATAN + 1) }).ok, false);
  assert.equal(parseLeadInput({ ...valid, noTelefon: "hello" }).ok, false);
});

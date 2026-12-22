import { test } from "node:test";
import assert from "node:assert/strict";
import { AGIHAN_OPTIONS, labelAgihan, MAX_NAMA, parseBookingInput } from "./booking-input.ts";

const valid = {
  pakejId: "pkj_1",
  jenisTempahan: "BAHAGIAN",
  jumlahBahagian: 2,
  pilihanAgihan: "AMBIL_SENDIRI",
  peserta: [{ namaPeserta: "  Ali bin Abu  ", untukSiapa: "" }],
};

test("accepts a valid booking and trims/normalises peserta fields", () => {
  const r = parseBookingInput(valid);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.value.peserta[0].namaPeserta, "Ali bin Abu");
  assert.equal(r.value.peserta[0].untukSiapa, undefined);
});

test("bahagian booking allows 1 to 6 only", () => {
  for (const n of [0, 7, 8, 1.5, "3", null]) assert.equal(parseBookingInput({ ...valid, jumlahBahagian: n }).ok, false, String(n));
  assert.equal(parseBookingInput({ ...valid, jumlahBahagian: 6 }).ok, true);
});
test("7 bahagian message points to Seekor", () => {
  const r = parseBookingInput({ ...valid, jumlahBahagian: 7 });
  assert.equal(r.ok, false); if (r.ok) return;
  assert.match(r.message, /Seekor/);
});
test("seekor booking is always 7 bahagian", () => {
  const r = parseBookingInput({ ...valid, jenisTempahan: "SEEKOR", jumlahBahagian: 2 });
  assert.equal(r.ok, true); if (!r.ok) return;
  assert.equal(r.value.jumlahBahagian, 7);
});
test("rejects unknown jenisTempahan", () => {
  for (const j of ["", "EKOR", undefined, 1]) assert.equal(parseBookingInput({ ...valid, jenisTempahan: j }).ok, false, String(j));
});
test("peserta may not exceed bahagian", () => {
  const dua = [{ namaPeserta: "A" }, { namaPeserta: "B" }];
  assert.equal(parseBookingInput({ ...valid, jumlahBahagian: 1, peserta: dua }).ok, false);
  assert.equal(parseBookingInput({ ...valid, jumlahBahagian: 2, peserta: dua }).ok, true);
  const lapan = Array.from({ length: 8 }, (_, i) => ({ namaPeserta: `P${i}` }));
  assert.equal(parseBookingInput({ ...valid, jenisTempahan: "SEEKOR", peserta: lapan }).ok, false);
  assert.equal(parseBookingInput({ ...valid, jenisTempahan: "SEEKOR", peserta: lapan.slice(0, 7) }).ok, true);
});

test("offers the four agihan options PIJV asked for, in order", () => {
  assert.deepEqual(AGIHAN_OPTIONS.map((o) => o.label), [
    "Ambil semua bahagian daging",
    "Ambil 1/3 bahagian sahaja",
    "Ambil 2/3 bahagian sahaja",
    "Agihan sepenuhnya bahagian oleh PIJV",
  ]);
  for (const o of AGIHAN_OPTIONS) {
    assert.equal(parseBookingInput({ ...valid, pilihanAgihan: o.value }).ok, true, o.value);
  }
});

test("retired agihan values cannot be booked but old bookings keep a label", () => {
  for (const lama of ["AGIH_SAUDARA", "SERAH_ASNAF"]) {
    assert.equal(parseBookingInput({ ...valid, pilihanAgihan: lama }).ok, false, lama);
  }
  assert.equal(labelAgihan("AMBIL_SENDIRI"), "Ambil 1/3 bahagian sahaja");
  assert.equal(labelAgihan("AGIH_SAUDARA"), "Agihkan kepada sanak saudara/jiran");
  assert.equal(labelAgihan("SERAH_ASNAF"), "Serahkan 100% kepada asnaf (MAIJ)");
  assert.equal(labelAgihan("LAIN"), "LAIN");
});

test("rejects an agihan value outside the allowed list", () => {
  assert.equal(parseBookingInput({ ...valid, pilihanAgihan: "ANYTHING" }).ok, false);
  assert.equal(parseBookingInput({ ...valid, pilihanAgihan: "" }).ok, false);
});

test("rejects missing, blank, too many or oversized peserta", () => {
  assert.equal(parseBookingInput({ ...valid, peserta: [] }).ok, false);
  assert.equal(parseBookingInput({ ...valid, peserta: "x" }).ok, false);
  assert.equal(parseBookingInput({ ...valid, peserta: [{ namaPeserta: "   " }] }).ok, false);
  const eight = Array.from({ length: 8 }, () => ({ namaPeserta: "A" }));
  assert.equal(parseBookingInput({ ...valid, peserta: eight }).ok, false);
  const long = "x".repeat(MAX_NAMA + 1);
  assert.equal(parseBookingInput({ ...valid, peserta: [{ namaPeserta: long }] }).ok, false);
  assert.equal(
    parseBookingInput({ ...valid, peserta: [{ namaPeserta: "A", niatKorban: long }] }).ok,
    false,
  );
});

test("rejects a missing or non-string pakejId and non-object input", () => {
  assert.equal(parseBookingInput({ ...valid, pakejId: "" }).ok, false);
  assert.equal(parseBookingInput({ ...valid, pakejId: 42 }).ok, false);
  assert.equal(parseBookingInput(null).ok, false);
  assert.equal(parseBookingInput("booking").ok, false);
});

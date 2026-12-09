# Katalog, Stok & Tempahan Seekor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the tag-based katalog mockup with one real catalogue + booking flow that offers Bahagian (1–6) and Seekor at the official 1448H prices, counts bookings against an admin-set per-grade stock, and lets admin record tag numbers later.

**Architecture:** Pure rules (`lib/gred.ts`, `lib/harga.ts`, `lib/stok.ts`, `lib/kod-ternakan-input.ts`, `lib/booking-input.ts`) are unit-tested with `node --test`. Server Actions (`app/actions/booking.ts`, new `app/actions/admin-stok.ts`) use them inside Prisma transactions with compare-and-set. `/katalog` is a server page feeding a client component; state lives in the URL (`?gred=&jenis=`).

**Tech Stack:** Next.js 16.3.3 App Router (read `node_modules/next/dist/docs/` before using Next APIs), React 19, TypeScript, Prisma 7 + PostgreSQL, Auth.js v5, Tailwind v4 tokens.

**Spec:** `docs/superpowers/specs/2026-12-09-katalog-stok-seekor-design.md` (decisions D1–D11 are referenced below).

## Global Constraints

- Branch: `feat/katalog-stok-seekor` off `main`; PR into `main`. Commit after each task.
- Program year constant: `"1448H"`.
- Prices (D1, exact): Gred B 891 / 5655 · Gred A 973 / 6232 · Super A 1200 / 7818 · Premium 1349 / 8848.
- `MAX_BAHAGIAN_TEMPAHAN = 6`; `BAHAGIAN_SEEKOR = 7`.
- Disclaimer text (exact): `Gambar adalah untuk tujuan ilustrasi sahaja. Rupa dan ciri sebenar ternakan mungkin berbeza.`
- All user-facing copy in Bahasa Malaysia. Actions return `{ ok: true, ... } | { ok: false, error: { code, message } }`; never throw to the client.
- Pure `lib/*.ts` files: no `@/` imports, no Prisma runtime import (types only), imported in tests with `.ts` extension.
- Every admin page/action calls `requireAdmin()` first; admin data changes call `writeAudit(tx, ...)` in the same transaction.
- Status/capacity/counter changes use `updateMany` compare-and-set, never read-then-write.
- Quote style: double quotes in `lib/` and `app/actions/`, single in components.
- Images: all grade images come from `lib/gred.ts` only (swap-later reminder, D11).

## Review Focus

1. **Two customers race for the last lembu of a grade** — exactly one succeeds; the other gets `STOK_HABIS`, and `bilanganTernakan` never exceeds `stokEkor`. (Task 4: CAS on `bilanganTernakan`. The repo has no DB test harness, so this is verified by code review of `bukaLembu`, not by an automated test — reviewers must check it.)
2. **A Bahagian booking needs more bahagian than remain** (e.g. 3 asked, 2 left) — whole booking rolls back with `STOK_HABIS`, no partial allocation left behind. (Task 4 step 4 manual check.)
3. **Tampered payloads** — `SEEKOR` for a grade with no `hargaEkor`, `BAHAGIAN` with 7, more peserta than bahagian, unknown `jenisTempahan`: all rejected server-side. (Task 2 tests + Task 4 `SEEKOR_TIDAK_DITAWARKAN`.)
4. **Admin lowers stock below lembu already opened, or types junk** ("abc", "-1", "1.5", "  ") — rejected with a clear message; blank means unlimited. (Task 3 `parseStokEkor` tests.)
5. **Tag input edge cases** — lower-case/space-padded input normalised, duplicate tag on another lembu rejected without touching either lembu, blank clears the tag. (Task 7 tests + unique-conflict handling.)

---

### Task 1: Schema, grade source of truth, seed

**Files:**
- Modify: `prisma/schema.prisma` (Pakej, Booking, new enum)
- Create: `prisma/migrations/<timestamp>_katalog_stok_seekor/migration.sql` (generated, then edited for backfill)
- Create: `lib/gred.ts`, `lib/gred.test.ts`
- Modify: `prisma/seed.ts`

**Interfaces:**
- Produces (schema): `Pakej.hargaEkor Decimal? @db.Decimal(10,2)`, `Pakej.stokEkor Int?`, `Pakej.bilanganTernakan Int @default(0)`, `enum JenisTempahan { BAHAGIAN SEEKOR }`, `Booking.jenisTempahan JenisTempahan @default(BAHAGIAN)`.
- Produces (`lib/gred.ts`):
  ```ts
  export const DISCLAIMER_GAMBAR: string;
  export interface Gred { slug: "b" | "a" | "super-a" | "premium"; namaGred: string; hargaBahagian: number; hargaEkor: number; beratMinKg: number | null; beratMaxKg: number | null; gambar: string; }
  export const GRED_LIST: readonly Gred[];          // order: B, A, Super A, Premium
  export function gredBySlug(slug: string | undefined): Gred | undefined;
  export function gredByNama(namaGred: string): Gred | undefined;
  ```

- [ ] **Step 1: Write failing test `lib/gred.test.ts`**

```ts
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
```

- [ ] **Step 2: Run `pnpm test` — expect FAIL (module not found).**

- [ ] **Step 3: Implement `lib/gred.ts`.** Weights from `prisma/seed.ts` (B 290–320, A 380–410, Super A 480–520, Premium null). Images: B, A, Super A = the current URLs in `app/page.tsx` `PAKEJ_GRED`; Premium = the `GALERI[1].src` URL in `app/page.tsx` (the old MY-SA003 photo) so it differs from Super A. Head comment: placeholders, real photos pending from PIJV (D11).

- [ ] **Step 4: Run `pnpm test` — expect PASS.**

- [ ] **Step 5: Edit schema** per Interfaces, with comments citing D2/D5. Run `pnpm exec prisma migrate dev --create-only --name katalog_stok_seekor`.

- [ ] **Step 6: Append backfill to the generated `migration.sql`:**

```sql
-- Count lembu already opened per grade so the stock counter starts correct.
UPDATE "pakej" p SET "bilanganTernakan" = (SELECT COUNT(*) FROM "ternakan" t WHERE t."pakejId" = p."id");
```

Then `pnpm exec prisma migrate dev` — expect "migrations applied", client regenerated.

- [ ] **Step 7: Rewrite `prisma/seed.ts`** to import `GRED_LIST` from `"../lib/gred.ts"` (keep the `legacyNama` map for "Gred Super A" → "Super A") and set `harga` and `hargaEkor` on both create and update. Keep `ansuranBulanan` values as they are. Run `node prisma/seed.ts` — expect four "Dikemas kini"/"Seeded" lines.

- [ ] **Step 8: Commit** `feat(db): add hargaEkor, stokEkor, jenisTempahan and grade source of truth`.

---

### Task 2: Pricing rules and booking input

**Files:**
- Create: `lib/harga.ts`, `lib/harga.test.ts`
- Modify: `lib/booking-input.ts`, `lib/booking-input.test.ts`

**Interfaces:**
- Produces (`lib/harga.ts`):
  ```ts
  export const MAX_BAHAGIAN_TEMPAHAN = 6;
  export const BAHAGIAN_SEEKOR = 7;
  export type Jenis = "BAHAGIAN" | "SEEKOR";
  export function kiraJumlahHarga(jenis: Jenis, hargaBahagian: number, hargaEkor: number | null, jumlahBahagian: number): number | null; // null when SEEKOR and hargaEkor is null
  export function penjimatanSeekor(hargaBahagian: number, hargaEkor: number): number; // 7*bahagian - ekor
  export function formatRM(n: number): string; // "RM 5,655" (en-MY grouping, no decimals when whole, else 2dp)
  ```
- Produces (`lib/booking-input.ts`): `BookingInput` gains `jenisTempahan: Jenis`; for SEEKOR `jumlahBahagian` is always returned as 7. `MAX_BAHAGIAN` is removed (replace uses with `MAX_BAHAGIAN_TEMPAHAN`). Imports from `"./harga.ts"`.

- [ ] **Step 1: Write failing tests `lib/harga.test.ts`**

```ts
test("bahagian price is harga x n", () => assert.equal(kiraJumlahHarga("BAHAGIAN", 973, 6232, 3), 2919));
test("seekor price is harga ekor regardless of n", () => assert.equal(kiraJumlahHarga("SEEKOR", 891, 5655, 7), 5655));
test("seekor with no harga ekor is null", () => assert.equal(kiraJumlahHarga("SEEKOR", 891, null, 7), null));
test("saving shown for 7 bahagian", () => {
  assert.equal(penjimatanSeekor(891, 5655), 582);
  assert.equal(penjimatanSeekor(1349, 8848), 595);
});
test("formatRM", () => { assert.equal(formatRM(5655), "RM 5,655"); assert.equal(formatRM(891.5), "RM 891.50"); });
```

- [ ] **Step 2: Add failing cases to `lib/booking-input.test.ts`** (update `valid` to include `jenisTempahan: "BAHAGIAN"`; replace the 1–7 test):

```ts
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
```

- [ ] **Step 3: Run `pnpm test` — expect the new tests to FAIL.**

- [ ] **Step 4: Implement `lib/harga.ts` and update `parseBookingInput`.** Messages (exact): 7 for Bahagian → `"Untuk 7 bahagian, sila pilih tempahan Seekor (lebih jimat)."`; other bad counts → `"Bilangan bahagian mesti antara 1 hingga 6."`; bad jenis → `"Sila pilih jenis tempahan."`; too many peserta → `` `Maksimum ${n} peserta bagi ${n} bahagian.` ``. Keep `MAX_PESERTA = 7`.

- [ ] **Step 5: Run `pnpm test` — expect PASS.**

- [ ] **Step 6: Commit** `feat(booking): seekor pricing and bahagian 1-6 / peserta rules`.

---

### Task 3: Stock rules

**Files:**
- Create: `lib/stok.ts`, `lib/stok.test.ts`

**Interfaces:**
- Consumes: `BAHAGIAN_SEEKOR` from `./harga.ts`.
- Produces:
  ```ts
  export interface SlotStok { bahagianTerjual: number; bahagianMaksimum: number; status: "DIBUKA" | "PENUH" | "DIPERUNTUKKAN" | "SELESAI"; }
  export type StatusStok = "MASIH_TERSEDIA" | "STOK_HABIS";
  export const STATUS_STOK_LABEL: Record<StatusStok, string>; // "Masih Tersedia", "Stok Habis"
  export interface RingkasanStok {
    bahagianTersedia: number | null;   // null = unlimited
    seekorTersedia: number | null;     // null = unlimited
    statusBahagian: StatusStok;
    statusSeekor: StatusStok;
    lembuSeparaDitempah: { terjual: number; maksimum: number } | null; // the DIBUKA slot with the most bahagian sold, 0 < terjual < maksimum
  }
  export function ringkasanStok(stokEkor: number | null, bilanganTernakan: number, slots: SlotStok[]): RingkasanStok;
  export function parseStokEkor(raw: string, minimum: number): { ok: true; value: number | null } | { ok: false; message: string };
  export const MAX_STOK_EKOR = 10000;
  ```
- Rules (ringkasanStok): open = slots with status DIBUKA; `belumDibuka = stokEkor === null ? null : max(0, stokEkor - bilanganTernakan)`; `bahagianTersedia = null if unlimited else Σ(maks − terjual over open) + 7 × belumDibuka`; `seekorTersedia = null if unlimited else count(open with terjual 0) + belumDibuka`; status is STOK_HABIS exactly when the count is 0.

- [ ] **Step 1: Write failing tests `lib/stok.test.ts`**

```ts
const s = (terjual: number, status: SlotStok["status"] = "DIBUKA"): SlotStok => ({ bahagianTerjual: terjual, bahagianMaksimum: 7, status });
test("unlimited stock is always available", () => {
  const r = ringkasanStok(null, 3, [s(7, "PENUH"), s(3)]);
  assert.equal(r.bahagianTersedia, null); assert.equal(r.statusBahagian, "MASIH_TERSEDIA"); assert.equal(r.statusSeekor, "MASIH_TERSEDIA");
});
test("counts open bahagian and unopened lembu", () => {
  const r = ringkasanStok(3, 2, [s(7, "PENUH"), s(3)]);
  assert.equal(r.bahagianTersedia, 4 + 7); assert.equal(r.seekorTersedia, 1);
  assert.deepEqual(r.lembuSeparaDitempah, { terjual: 3, maksimum: 7 });
});
test("seekor sold out while bahagian remain", () => {
  const r = ringkasanStok(2, 2, [s(7, "PENUH"), s(5)]);
  assert.equal(r.statusSeekor, "STOK_HABIS"); assert.equal(r.statusBahagian, "MASIH_TERSEDIA"); assert.equal(r.bahagianTersedia, 2);
});
test("empty reopened lembu counts for seekor", () => {
  assert.equal(ringkasanStok(1, 1, [s(0)]).seekorTersedia, 1);
});
test("everything full is STOK_HABIS", () => {
  const r = ringkasanStok(1, 1, [s(7, "PENUH")]);
  assert.equal(r.statusBahagian, "STOK_HABIS"); assert.equal(r.statusSeekor, "STOK_HABIS"); assert.equal(r.lembuSeparaDitempah, null);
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
```

- [ ] **Step 2: Run `pnpm test` — expect FAIL.**
- [ ] **Step 3: Implement `lib/stok.ts`.** `parseStokEkor` accepts only `/^\d+$/` after trim; below minimum → `` `Stok tidak boleh kurang daripada ${minimum} ekor (lembu yang telah dibuka).` ``; non-number → `"Sila masukkan nombor bulat, atau kosongkan untuk tanpa had."`; above max → `` `Maksimum ${MAX_STOK_EKOR} ekor.` ``.
- [ ] **Step 4: Run `pnpm test` — expect PASS.**
- [ ] **Step 5: Commit** `feat(stok): per-grade stock summary and admin stock input rules`.

---

### Task 4: Booking action with Seekor and stock guard; katalog query

**Files:**
- Modify: `app/actions/booking.ts`
- Create: `lib/katalog.ts` (server helper, uses Prisma — not unit-tested)

**Interfaces:**
- Consumes: `parseBookingInput` (Task 2), `kiraJumlahHarga` (Task 2), `ringkasanStok`, `RingkasanStok` (Task 3), `gredByNama` (Task 1).
- Produces (`lib/katalog.ts`):
  ```ts
  export interface KatalogGred { pakejId: string; slug: Gred["slug"]; namaGred: string; hargaBahagian: number; hargaEkor: number | null; beratMinKg: number | null; beratMaxKg: number | null; gambar: string; stok: RingkasanStok; }
  export async function getKatalog(tahunProgram: string): Promise<KatalogGred[]>; // active pakej, order by harga asc, prices from DB, gambar/slug from gredByNama; pakej with no matching Gred are skipped
  ```
- Produces (`createBooking`): new error codes `STOK_HABIS` (message `"Maaf, stok tidak mencukupi untuk pilihan ini. Sila kurangkan bilangan bahagian atau pilih gred lain."`) and `SEEKOR_TIDAK_DITAWARKAN` (`"Tempahan seekor tidak ditawarkan bagi gred ini."`). Booking row stores `jenisTempahan`. `listPakej` is removed once Task 5 no longer uses it.

- [ ] **Step 1: Add unexported helpers in `app/actions/booking.ts`:**
  - `class StokHabisError extends Error {}`
  - `bukaLembu(tx, pakejId): Promise<Ternakan>` — reads `{ stokEkor, bilanganTernakan }`; throws `StokHabisError` if `stokEkor !== null && bilanganTernakan >= stokEkor`; CAS `pakej.updateMany({ where: { id, bilanganTernakan: n }, data: { bilanganTernakan: { increment: 1 } } })`, retry up to 10 on `count === 0`; then `ternakan.create({ data: { pakejId, status: "DIBUKA" } })`.
  - `allocateSeekor(tx, pakejId, bookingId)` — find `DIBUKA` slot with `bahagianTerjual: 0` (oldest); claim with CAS `updateMany({ where: { id, status: "DIBUKA", bahagianTerjual: 0 }, data: { bahagianTerjual: 7, status: "PENUH" } })`, retry on 0; if none exists, `bukaLembu` then set it to 7/PENUH. Create `peruntukanBahagian` with 7.
  - `allocateBahagian` — change slot ordering to `[{ bahagianTerjual: "desc" }, { createdAt: "asc" }]` with `where: { pakejId, status: "DIBUKA", bahagianTerjual: { lt: 7 } }` (fill partly booked lembu first so empty ones stay free for Seekor, D6); replace the inline `ternakan.create` with `bukaLembu`. Keep existing CAS/retry.

- [ ] **Step 2: Update `createBooking`:** if `jenisTempahan === "SEEKOR"` and `pakej.hargaEkor === null` → `SEEKOR_TIDAK_DITAWARKAN`. Price via `kiraJumlahHarga(input.jenisTempahan, Number(pakej.harga), pakej.hargaEkor === null ? null : Number(pakej.hargaEkor), input.jumlahBahagian)`. Store `jenisTempahan`. Call `allocateSeekor` or `allocateBahagian`. Wrap the `$transaction` in try/catch: `StokHabisError` → `STOK_HABIS` result; other errors → log `[createBooking]` and return `SERVER_ERROR` (`"Ralat pelayan. Sila cuba lagi."`).

- [ ] **Step 3: Implement `lib/katalog.ts`** (`include: { ternakan: { select: { bahagianTerjual, bahagianMaksimum, status } } }`).

- [ ] **Step 4: Verify.** `pnpm exec tsc --noEmit` and `pnpm lint` — expect no errors. Manual DB check with `pnpm dev` after Task 5 (listed in Task 8).

- [ ] **Step 5: Commit** `feat(booking): seekor allocation and stock-limited lembu opening`.

---

### Task 5: `/katalog` as the single catalogue + booking flow

**Files:**
- Modify: `app/katalog/page.tsx`
- Create: `components/katalog-tempahan.tsx` (client: filters + cards), `components/gred-gambar.tsx` (image + disclaimer)
- Modify: `components/booking-form.tsx`
- Modify: `app/pakej-korban/page.tsx` (becomes redirect), `proxy.ts`, `components/site-header.tsx`, `components/site-footer.tsx`, `app/tempahan-saya/page.tsx`, `app/actions/auth.ts`
- Delete: `components/katalog-lembu-mock.tsx`

**Interfaces:**
- Consumes: `getKatalog`, `KatalogGred` (Task 4); `kiraJumlahHarga`, `penjimatanSeekor`, `formatRM`, `MAX_BAHAGIAN_TEMPAHAN`, `BAHAGIAN_SEEKOR` (Task 2); `STATUS_STOK_LABEL` (Task 3); `DISCLAIMER_GAMBAR`, `gredBySlug` (Task 1).
- Produces:
  ```tsx
  export function GredGambar(props: { src: string; alt: string; sizes: string; className?: string }): JSX.Element; // next/image fill + caption with DISCLAIMER_GAMBAR below the image
  export function KatalogTempahan(props: { gredList: KatalogGred[]; gred?: string; jenis: "BAHAGIAN" | "SEEKOR"; signedIn: boolean }): JSX.Element;
  export function BookingForm(props: { gred: KatalogGred; jenis: "BAHAGIAN" | "SEEKOR" }): JSX.Element;
  ```
- URL contract: `/katalog?gred=<slug>&jenis=bahagian|seekor#tempah`. Missing/invalid `jenis` → `bahagian`; invalid `gred` → no booking section.

- [ ] **Step 1: Read** `node_modules/next/dist/docs/` pages on `searchParams` (async in pages), `redirect`/`permanentRedirect`, and `next/image` before writing code.

- [ ] **Step 2: `app/katalog/page.tsx`** — `export const dynamic = 'force-dynamic'`; await `searchParams`; `getKatalog('1448H')`; `auth()` for `signedIn`; render heading "Katalog & Tempahan Korban Barakah 1448H" and `<KatalogTempahan>`. Metadata description updated (no "mockup").

- [ ] **Step 3: `components/katalog-tempahan.tsx`** —
  - Filter bar: grade chips (Semua + 4) and type toggle "Bahagian (1/7)" / "Seekor", both updating the URL with `router.replace` (no scroll jump). Accessible: chips are `<button aria-pressed>`, toggle is a radio group with labels.
  - Results: grades matching the grade filter whose status for the chosen type is `MASIH_TERSEDIA` (D7); empty state "Tiada pilihan tersedia untuk penapisan ini." with a reset button.
  - Card: `GredGambar`, grade badge, "Harga 1 Ekor" and "Harga 1 Bahagian" (`formatRM`), weight range when present, badge "Bahagian Masih Tersedia" / "Seekor Masih Tersedia", and when `lembuSeparaDitempah` and type is Bahagian: "Bahagian Telah Ditempah: x/7". Button "Tempah" → `?gred=<slug>&jenis=<type>#tempah`.
  - Booking section `id="tempah"` when a valid grade is selected: if `!signedIn`, a "Log masuk untuk menempah" link to `/log-masuk?callbackUrl=<encoded /katalog?gred=..&jenis=..>`; else `<BookingForm key={slug+jenis} gred jenis>`.
  - Responsive: 1 col mobile, 2 sm, 4 lg — match homepage card styling.

- [ ] **Step 4: Rework `components/booking-form.tsx`** — remove the grade select (grade comes from props). Type toggle synced to URL. Bahagian stepper min 1, max `min(MAX_BAHAGIAN_TEMPAHAN, stok.bahagianTersedia ?? Infinity)`; below it the hint `Untuk 7 bahagian, pilih Seekor — lebih jimat ${formatRM(penjimatanSeekor(...))}` linking to `jenis=seekor` (only when `hargaEkor` is not null and Seekor is available). Seekor shows "1 ekor (7 bahagian)". Peserta "Tambah" disabled at `jumlahBahagian` (7 for Seekor); reducing bahagian trims extra peserta. Summary: `${namaGred} · ${n} bahagian` or `${namaGred} · Seekor (7 bahagian)` and total from `kiraJumlahHarga`. Submit sends `jenisTempahan`. Show `STOK_HABIS` / other action messages in the existing error box and `router.refresh()` on `STOK_HABIS` so badges update.

- [ ] **Step 5: Redirect** — `app/pakej-korban/page.tsx` awaits `searchParams` and calls `permanentRedirect` to `/katalog` with only `gred` and `jenis` copied (whitelisted, URL-encoded). Remove `/pakej-korban` from `PROTECTED_PATHS` and `matcher` in `proxy.ts`. Update links: header (single item "Pakej Korban" → `/katalog`, drop the separate "Katalog" item), footer, `app/tempahan-saya/page.tsx`, `app/actions/auth.ts` `redirectTo: "/katalog"`. Delete `components/katalog-lembu-mock.tsx`.

- [ ] **Step 6: Verify.** `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test` pass. `grep -rn "pakej-korban\|katalog-lembu-mock\|listPakej" app components lib` returns only the redirect page.

- [ ] **Step 7: Commit** `feat(katalog): single catalogue and booking flow with filters and stock status`.

---

### Task 6: Homepage grade section

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `GRED_LIST`, `formatRM` (Tasks 1–2), `GredGambar` (Task 5).

- [ ] **Step 1:** Replace the `PAKEJ_GRED` constant with `GRED_LIST` (keep `popular` for Gred A as a local `slug === 'a'` check). Prices via `formatRM`. Image via `GredGambar` (disclaimer under every grade photo). Buttons: "Pilih Bahagian" → `/katalog?gred=<slug>&jenis=bahagian#tempah`, "Tempah Seekor" → `/katalog?gred=<slug>&jenis=seekor#tempah`; remove "Pilih Lembu Tag". "Buka Katalog Lembu Lengkap" links → `/katalog`. Corporate block heading/copy: "Pakej Korporat & Tempahan Lebih Seekor" / "Ingin menempah beberapa ekor lembu bagi kariah surau atau CSR syarikat? Dapatkan sebut harga rasmi." Add one disclaimer line (`DISCLAIMER_GAMBAR`, small muted text) under the gallery grid, since it also shows cattle.
- [ ] **Step 2: Verify** `pnpm exec tsc --noEmit` and `pnpm lint` pass.
- [ ] **Step 3: Commit** `feat(home): distinct grade photos, disclaimer and seekor links`.

---

### Task 7: Admin "Stok & Ternakan" tab

**Files:**
- Create: `lib/kod-ternakan-input.ts`, `lib/kod-ternakan-input.test.ts`
- Create: `lib/admin-stok.ts` (server query), `app/actions/admin-stok.ts`, `components/admin-stok-ternakan.tsx`
- Modify: `lib/audit.ts`, `components/admin-dashboard-mock.tsx`, `app/admin/page.tsx`

**Interfaces:**
- Consumes: `parseStokEkor`, `ringkasanStok` (Task 3), `requireAdmin`, `writeAudit`.
- Produces:
  ```ts
  // lib/kod-ternakan-input.ts
  export const MAX_KOD = 30;
  export function parseKodTernakan(raw: unknown): { ok: true; value: string | null } | { ok: false; message: string };
  // trim + uppercase; "" -> null (clears); allowed /^[A-Z0-9][A-Z0-9-]*$/ up to MAX_KOD

  // lib/admin-stok.ts  (callers must have passed requireAdmin())
  export interface AdminStokGred { pakejId: string; namaGred: string; stokEkor: number | null; bilanganTernakan: number; lembuPenuh: number; bahagianTerjual: number; ringkasan: RingkasanStok;
    ternakan: { id: string; kodTernakan: string | null; bahagianTerjual: number; bahagianMaksimum: number; status: string; noTempahan: string[] }[]; }
  export async function listStokTernakan(tahunProgram: string): Promise<AdminStokGred[]>;

  // app/actions/admin-stok.ts
  export async function setStokPakej(pakejId: string, raw: string): Promise<ActionResult>;
  export async function setKodTernakan(ternakanId: string, raw: string): Promise<ActionResult>;
  ```
- Audit actions added to `AuditEntry["action"]`: `"PAKEJ_STOK_CHANGE"`, `"TERNAKAN_KOD_CHANGE"`; entity types: `"Pakej"`, `"Ternakan"`.

- [ ] **Step 1: Write failing tests `lib/kod-ternakan-input.test.ts`**

```ts
test("normalises case and spaces", () => assert.deepEqual(parseKodTernakan("  cow-27-0456 "), { ok: true, value: "COW-27-0456" }));
test("blank clears", () => { assert.deepEqual(parseKodTernakan(""), { ok: true, value: null }); assert.deepEqual(parseKodTernakan("   "), { ok: true, value: null }); });
test("rejects bad characters, leading dash, overlong, non-string", () => {
  for (const bad of ["COW 27", "-COW", "COW_1", "A".repeat(31), 123, null]) assert.equal(parseKodTernakan(bad).ok, false, String(bad));
});
```

- [ ] **Step 2: Run `pnpm test` — expect FAIL. Implement. Run — expect PASS.**

- [ ] **Step 3: `setStokPakej`** — `requireAdmin` → in a transaction read pakej `{ stokEkor, bilanganTernakan }`; `parseStokEkor(raw, bilanganTernakan)`; CAS `pakej.updateMany({ where: { id, bilanganTernakan: read.bilanganTernakan }, data: { stokEkor: value } })` so a lembu opened meanwhile forces `CONFLICT` ("Data baru sahaja berubah. Sila muat semula halaman."); audit `{ from, to }`; `revalidatePath('/admin')` and `revalidatePath('/katalog')`. Same `ActionResult`/`fail` pattern as `app/actions/admin-booking.ts`.

- [ ] **Step 4: `setKodTernakan`** — `requireAdmin`; `parseKodTernakan`; transaction: read old `kodTernakan` (NOT_FOUND if missing); `ternakan.update({ data: { kodTernakan } })` only — no other field; audit `{ from, to }`. Catch Prisma `P2002` → `{ code: "KOD_DIGUNAKAN", message: "Nombor tag ini telah digunakan bagi ternakan lain." }`.

- [ ] **Step 5: `components/admin-stok-ternakan.tsx`** (client) — per grade card: stock input (placeholder "Tanpa had", helper "Minimum: N (lembu telah dibuka)"), Simpan button with pending state and inline success/error; stats (lembu dibuka, penuh, bahagian terjual, status Bahagian/Seekor). Table of opened lembu: kod input + Simpan, "x/7", status label, booking numbers. Empty state when no lembu opened. Labels linked with `htmlFor`/`id`.

- [ ] **Step 6: Wire the tab** — in `admin-dashboard-mock.tsx` rename tab `ternakan` to label "Stok & Ternakan" (remove its mock `count`), add `ternakanSlot` prop rendered like `tempahanSlot`; accept `?tab=ternakan` in `app/admin/page.tsx`, fetch `listStokTernakan('1448H')` alongside the others.

- [ ] **Step 7: Verify** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint` pass.
- [ ] **Step 8: Commit** `feat(admin): stock per grade and tag number entry`.

---

### Task 8: Booking views, docs, end-to-end verification

**Files:**
- Modify: `app/tempahan-saya/page.tsx`, `app/tempahan-saya/[bookingId]/page.tsx`, `app/admin/tempahan/[bookingId]/page.tsx`, `components/admin-booking-ledger.tsx`, `lib/admin-bookings.ts` (select `jenisTempahan`)
- Modify: `CLAUDE.md` ("What exists" table + Known open issues: price conflict resolved; katalog no longer a mockup)

- [ ] **Step 1:** Add `export function labelTempahan(jenis: Jenis, jumlahBahagian: number): string` to `lib/harga.ts` with test: `("SEEKOR", 7) → "Seekor (7 bahagian)"`, `("BAHAGIAN", 3) → "3 bahagian"`. Use it in all four views. Customer views never show `kodTernakan` (D10).
- [ ] **Step 2: Update `CLAUDE.md`.**
- [ ] **Step 3: Full checks** — `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint` pass.
- [ ] **Step 4: Browser verification with `pnpm dev`** (preview tools), as an admin user:
  1. `/katalog`: 4 grades, prices per D1, disclaimer under each image, filters work, signed-out shows login link that returns to the same selection.
  2. Admin sets Gred B stock to 1. Book 3 bahagian Gred B → OK; Seekor filter now hides Gred B; card shows "Bahagian Telah Ditempah: 3/7".
  3. Try 5 bahagian Gred B → `STOK_HABIS`, ledger shows no new booking, Ternakan still 3/7 (Review Focus 2).
  4. Book 4 bahagian → OK; Gred B disappears from both filters (Stok Habis).
  5. Admin tries stock 0 → rejected with minimum message. Clears stock → Gred B available again.
  6. Seekor Gred A → total RM 6,232, booking detail shows "Seekor (7 bahagian)". Cancel it in admin → Seekor Gred A available again.
  7. Admin enters tag " cow-27-0001 " on a lembu → saved as COW-27-0001; same tag on another lembu → KOD_DIGUNAKAN; booking status/peserta/payment unchanged.
  8. `/pakej-korban?gred=a&jenis=seekor` → lands on `/katalog?gred=a&jenis=seekor`.
  9. Mobile width (375px): filters and cards usable.
- [ ] **Step 5: Commit** `feat(booking): show booking type everywhere; docs` and open the PR into `main`. Remind Azhar to update the project Google Sheet and to request real grade photos from PIJV.

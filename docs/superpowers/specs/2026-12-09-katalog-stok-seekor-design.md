# Katalog, Stok & Tempahan Seekor — Design

**Date:** 2026-12-09
**Source:** client change list *"SENARAI PINDAAN WEBSITE MUDAH KORBAN 2027 / 1448H — 8 DIS 2026"* (PIJV, Nurul Ann), plus decisions agreed with Azhar on 2026-12-09.
**Status:** approved scope, ready for implementation.

## 1. Goal

Bring the public site in line with the official Korban Barakah 1448H poster and the client's operational needs:
one real catalogue/booking flow, a Seekor (whole animal) option at its own price, per-grade stock set by
admin, and an admin screen to record animal tag numbers later.

## 2. Decisions (agreed 2026-12-09)

| # | Decision |
|---|---|
| D1 | **Official prices** (per bahagian / per ekor): Gred B RM891 / RM5,655 · Gred A RM973 / RM6,232 · Super A RM1,200 / RM7,818 · Premium RM1,349 / RM8,848. Shown identically on homepage, katalog cards, booking form, order summary and payment/booking pages. |
| D2 | **Two booking types**: `BAHAGIAN` (1–6 bahagian, price = harga bahagian × n) and `SEEKOR` (one whole animal, 7 bahagian, price = harga ekor). |
| D3 | **Bahagian capped at 6.** A customer wanting 7 is pointed to Seekor, with the saving shown (7 × bahagian − ekor; e.g. Gred B RM582). |
| D4 | **Peserta ≤ bahagian**: 1..n names for a Bahagian booking of n; 1..7 for Seekor. |
| D5 | **Stock is dynamic, set by admin per grade** (`stokEkor`, number of lembu for the program year). Empty = unlimited (today's behaviour). Bookings count against it; admin may raise or lower it but never below the number of lembu already opened. Changes are audited. |
| D6 | **Counting rules**: Seekor takes one completely empty lembu. Bahagian fills a partly booked lembu first, then an empty one, then opens a new lembu if stock allows. A cancelled booking returns its bahagian (a cancelled Seekor frees the whole lembu). |
| D7 | **Availability shown to customers**: "Masih Tersedia" or "Stok Habis" per grade and booking type; plus "Bahagian Telah Ditempah: x/7" for the partly booked lembu a new Bahagian booking would join (ASSUMPTION — to be confirmed with client). Sold-out grades stay listed, greyed out with "Stok Habis", sorted after available ones and not bookable (changed 2026-12-10 at Azhar's request, replacing "show only available"). Exact stock numbers are not shown. |
| D8 | **One flow**: `/katalog` becomes the real Halaman 2 (filters + prices + status + booking form). The tag-based mockup is deleted. `/pakej-korban` permanently redirects to `/katalog`, keeping `gred`/`jenis` query values. Browsing is public; booking requires login. |
| D9 | **Filters**: grade (Semua / Gred B / Gred A / Super A / Premium) and type (Bahagian (1/7) / Seekor). No tag-number search. |
| D10 | **Tag numbers** are hidden from customers. Admin can enter/edit/clear `kodTernakan` per opened lembu at any time; doing so never changes bookings, peserta, payments or statuses. Unique per lembu. Audited. |
| D11 | **Photos**: each grade gets its own image slot in one source file; current placeholders are used until PIJV supplies real photos (Premium gets a different placeholder from Super A). Every cattle photo carries the disclaimer: *"Gambar adalah untuk tujuan ilustrasi sahaja. Rupa dan ciri sebenar ternakan mungkin berbeza."* |

## 3. Data model changes

- `Pakej.hargaEkor Decimal(10,2)?` — Seekor price; null = Seekor not offered for that grade.
- `Pakej.stokEkor Int?` — admin-set stock; null = unlimited.
- `Pakej.bilanganTernakan Int @default(0)` — number of lembu (Ternakan rows) ever opened for this grade. It is the compare-and-set counter that makes "open a new lembu" race-safe; backfilled from existing Ternakan rows.
- `enum JenisTempahan { BAHAGIAN SEEKOR }`; `Booking.jenisTempahan JenisTempahan @default(BAHAGIAN)`.
- No change to `Ternakan` (`kodTernakan String? @unique` already exists).

Why the minimum stock is `bilanganTernakan` (lembu opened) and not "lembu with bookings": opened-but-emptied
lembu (after cancellations) are reused before new ones are opened, so allowing stock below the opened count
would let those rows be sold beyond the limit.

## 4. Pages and screens

- **`/katalog`** — header, filter bar (grade chips, type toggle), grade cards (image + disclaimer, both prices,
  weight range, availability badge, "Bahagian Telah Ditempah" line, Tempah button), and a booking section
  (`#tempah`) shown when a grade and type are chosen in the URL (`?gred=a&jenis=bahagian`). Signed-out users
  see a "Log masuk untuk menempah" button whose `callbackUrl` keeps the selection.
- **Booking form** — type toggle, bahagian stepper (1–6, also limited by stock left), Seekor shows "1 ekor
  (7 bahagian)", peserta list capped by D4, agihan, order summary using D1/D2 prices, the D3 hint.
- **Homepage** — grade cards: distinct images, disclaimer, buttons "Pilih Bahagian" and "Tempah Seekor" to
  `/katalog?...#tempah`; "Pilih Lembu Tag" removed; corporate block copy adjusted for multi-ekor orders.
- **Admin › "Stok & Ternakan" tab** (replaces the mock "Ternakan & DVS RFID" tab) — per grade: stock input
  (blank = unlimited), opened / full / bahagian sold; list of opened lembu with tag input.
- **Customer and admin booking views** show "Seekor (7 bahagian)" or "n bahagian".

## 5. Out of scope

Payment gateway (B1), instalments, per-booking tag display to customers, booking-number fixes, real photos
(pending from PIJV), confirming D7's assumption with the client.

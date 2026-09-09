# Mudah Korban — API Contract (WBS 1.4 draft)

STATUS: Internal (frontend ⇄ backend) contract drafted 2026-09-03, covering every user-facing
and admin action in the Phase 1 task list. Anything that depends on an external party (IFCA,
the payment gateway, WhatsApp) is marked **BLOCKED** below — documented with a reasonable
placeholder shape so the rest of the app can be built against it, to be corrected once real
API docs/credentials exist. Search for "BLOCKED" to find everything that needs revisiting.
See `prisma/schema.prisma` for the full field-level detail behind every model named here.

UPDATE (2026-09-03): Per Azhar's decision, WhatsApp notifications (B2) and the IFCA invoice
integration (B3) are now **DEFERRED to a later phase** — put on hold until the web app is fully
working end-to-end, not just blocked pending an external dependency. They may be integrated in
a later phase, not necessarily right after Phase 1 launch. The payment gateway (B1) is
unaffected and remains an active blocker for launch. Search for "DEFERRED" to find what's out
of scope for now, and "BLOCKED (B1)" for what's still actively blocking launch.

---

## 1. Conventions

- **Auth**: handled by Auth.js (email OTP), not custom-built. Every action below except the
  public catalog list runs against a logged-in session; `userId` is taken from that session,
  never accepted as a client-supplied field.
- **Execution pattern**: user-triggered actions (anything a form or button on your own pages
  calls) are Next.js **Server Actions** — no need for a REST shape, just a typed function.
  Anything an *external* system calls into your app (a payment gateway webhook, a future IFCA
  callback) must be a real HTTP endpoint — a Route Handler under `app/api/.../route.ts` —
  since Server Actions aren't publicly callable.
- **Errors**: every action returns `{ ok: true, data }` or `{ ok: false, error: { code, message } }`
  rather than throwing across the server/client boundary, so the UI can show a clean message.
- **IDs**: all Prisma `id` fields are `cuid()` strings — pass them as opaque strings, never parse
  or construct them client-side.

---

## 2. Public catalog (no login required)

### `listPakej(tahunProgram: string)`
Returns active `Pakej` rows for the given program year — used by the Barakah booking form's
grade/package selector (WBS 3.1). Shape: array of `{ id, namaGred, beratMinKg, beratMaxKg,
harga, ansuranBulanan, bilanganBulanAnsuran }`.

---

## 3. Booking — Korban Barakah (WBS 3.1–3.5)

### `createBooking(input)`
The core action behind the whole booking form (grade → bahagian quantity → peserta details →
agihan choice → summary/confirm).

Input: `{ pakejId, jumlahBahagian, pilihanAgihan, peserta: [{ namaPeserta, untukSiapa?,
niatKorban? }] }` (`peserta` is an array per the WBS 1.2 assumption that a booking can hold
multiple participants — pending your client's confirmation, see WBS1.2_Soalan_Skema_DB.docx Q13).

Server-side, this: creates the `Booking` row (`noTempahan` auto-generated, prefix `KB`),
creates one `PesertaKorban` row per participant, resolves bahagian against open `Ternakan`
slots via `PeruntukanBahagian` (opening a new slot on overflow, per the WBS 1.2 assumption),
and creates a `Payment` row in `PENDING` status. Returns `{ bookingId, noTempahan,
jumlahHarga }` for the summary screen (WBS 3.5) to redirect into payment.

### `getBooking(bookingId)`
Returns full booking detail (status, peserta, payment history, invoice if any) — used by
WBS 7.1's booking success page and the customer portal's booking detail view.

### `listMyBookings()`
Returns the logged-in user's bookings, summarized (`noTempahan`, `status`, `jumlahHarga`,
`tarikhKorban` if allocated) — feeds WBS 8.2's status timeline.

---

## 4. Booking — Korban Prihatin (WBS 4.1–4.3)

### `createPenyertaanPrihatin(input)`
Input: `{}` (no grade/bahagian choice — Prihatin is a flat RM60×10-month enrolment for PIJM
staff). Creates a `PenyertaanPrihatin` row (`noPenyertaan` prefix `KP`) and its 10
`PrihatinPayment` rows pre-scheduled at `PENDING`. Does **not** create a `Payment` row —
Prihatin is salary-deducted, a separate process from the Barakah gateway flow (WBS 1.2, confirmed).

Staff eligibility (WBS 1.2 assumption): checked only as a self-declared/admin-set boolean on
`User.isStaffPijm`, not verified against an HR system — flag if that needs to change.

---

## 5. Payment — Korban Barakah gateway (WBS 6.1–6.4)

**BLOCKED (B1)** — everything in this section depends on which gateway you pick (FPX/card/
e-wallet provider) and its actual API. Documenting the shape you'll need so the booking flow
above can be built now and wired up later:

### `initiatePayment(bookingId, kaedahBayaran)` — placeholder shape
Expected to call the gateway's "create payment" API and return a redirect/checkout URL for
the customer. Until a gateway is chosen, stub this to return a fake success URL so the rest
of the flow (WBS 7.1–7.3) can be built and tested end-to-end.

### `POST /api/webhooks/payment` — placeholder shape
A Route Handler the gateway calls when a payment succeeds/fails. Expected to receive some
reference back to your `Payment.rujukanPembayaran`, verify the request is genuinely from the
gateway (signature/secret — mechanism TBD per provider), then update that `Payment.status`
and trigger the WBS 7.x confirmation emails. Revisit this whole section once WBS 6.1 (select
& onboard payment gateway) is actually done.

---

## 6. Notifications (WBS 7.1–7.3)

### `sendBookingConfirmationEmail(bookingId)`, `sendInvoiceEmail(bookingId)`, `sendPaymentSuccessEmail(bookingId)`
Internal actions, triggered after `createBooking` and after the payment webhook confirms
success. Not blocked — these just need an email-sending service (e.g. Resend), which is an
implementation detail, not an external contract.

**DEFERRED (B2)** — WhatsApp notifications (WBS 7.3 mentions WhatsApp alongside email): per
Azhar's decision (2026-09-03 update), this is on hold until the web app is fully working, not
just waiting on a provider choice (e.g. WhatsApp Business API via Twilio/Meta) — likely a
later-phase integration. Keep stubbing `sendPaymentSuccessEmail` to log instead of sending
WhatsApp; revisit once Phase 1 is live and stable.

---

## 7. IFCA invoice integration (WBS 5.1–5.4)

**DEFERRED (B3)** — per Azhar's decision (2026-09-03 update), IFCA integration is on hold until
the web app is fully working end-to-end — a later-phase item, independent of PIJ Finance IT's
response timeline on API access/docs (WBS 5.1). Placeholder shape so `Invois` records can still
be created locally in the meantime:

### `createInvoiceRequest(bookingId)` — placeholder
Expected to call IFCA with booking/customer/amount details and get back `{ noInvoisIfca,
status, urlPdf }`, stored on the `Invois` model (already schema'd as a shallow local
reference — WBS 1.2 assumption). Until access exists, stub this to generate a fake local
invoice number so the rest of the flow isn't blocked.

---

## 8. Customer Portal (WBS 8.1–8.4)

Not blocked — all internal, built on data already defined:

- **8.1 Login**: handled entirely by Auth.js, no custom action needed.
- **8.2 Booking status timeline**: uses `listMyBookings()` / `getBooking()` above, mapped
  against the `StatusTempahan` enum (`DITERIMA → BAYARAN_DITERIMA → PENYEDIAAN_TERNAKAN →
  HARI_KORBAN → SELESAI`, or `DIBATALKAN`).
- **8.3 Payment history**: `listPayments(bookingId)` — returns that booking's `Payment` rows.
- **8.4 Document downloads**: `getInvoiceUrl(bookingId)`, `getESijilUrl(pesertaId)` — return
  the stored `urlPdf` fields.

---

## 9. E-Sijil (WBS 9.1–9.3)

Not blocked (PDF generation library choice is an implementation detail, not an external contract):

### `generateESijil(pesertaId)`
Admin/system-triggered once a booking reaches `SELESAI`. Creates an `ESijil` row (one per
participant, per the WBS 1.2 assumption), generates the PDF, stores `urlPdf`.

### `sendESijilNotification(pesertaId)`
Email delivery — not blocked. **DEFERRED (B2)** applies again if this should also go via
WhatsApp — see the update note at the top of this document.

---

## 10. Admin Portal (WBS 12.1–12.6)

All internal, role-gated (`User` needs an admin/staff role — not yet modeled; add a role
field or a separate `Admin` table when this gets built, flagged here rather than guessed at
now since it wasn't part of the WBS 1.2 schema pass):

- **Booking management**: `listAllBookings(filters)`, `updateBookingStatus(bookingId, status)`,
  `cancelBooking(bookingId)`.
- **Payment reconciliation**: `listPayments(filters)` (admin-scoped version of §8.3).
- **Ternakan allocation**: `allocateTernakan(ternakanId, { kodTernakan, beratSebenarKg,
  tarikhKorban })` — the "Peruntukan Ternakan" admin step from the original requirements PDF,
  moves a `Ternakan` row from `DIBUKA`/`PENUH` to `DIPERUNTUKKAN`.
- **Agihan reporting**: `getAgihanReport(tahunProgram)` — aggregates `Booking.pilihanAgihan`
  counts for distribution planning.
- **Export reports**: `exportBookingsReport(filters, format)` — Excel/PDF, format TBD at
  build time.

---

## Open items summary (revisit later)

- **B1 — Payment gateway** (ACTIVE BLOCKER): not chosen yet. Blocks §5 (real `initiatePayment`
  + webhook). Still needed for Phase 1 launch — this one isn't deferred.
- **B2 — WhatsApp notifications** (DEFERRED to a later phase, 2026-09-03): on hold until the
  web app is fully working, not being actively pursued right now. Affects the WhatsApp half
  of §6 (WBS 7.3) and §9 (WBS 9.2).
- **B3 — IFCA API access** (DEFERRED to a later phase, 2026-09-03): on hold until the web app
  is fully working, regardless of PIJ Finance IT's response timeline. Affects §7 (WBS 5.1-5.4).
- **Admin role model**: not yet in `prisma/schema.prisma` — needs a role field/table before
  §10 can be built for real, separate from the WBS 1.2 assumptions list.
- Everything else above (booking, Prihatin, customer portal, e-sijil, admin CRUD) is buildable
  now against the existing schema and isn't waiting on anyone.

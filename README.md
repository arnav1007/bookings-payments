# Finance - Bookings (Ciergo Assignment)

A working build of the Finance - Bookings page from the Figma design and Notion spec.

## Run it

```bash
npm install
npm run dev
```

## What's implemented

- Breadcrumb (Home / Finance / Bookings, changes on calendar view)
- Net, You Give, You Get pills — calculated with the formulas from the Notion doc, with the right colours
- Filters: Booking Date, Travel Date, Booking Owner (multi-select with Advance Search), Booking Type, search by ID / Lead Pax / Amount, and Reset
- Three tabs:
  - **Bookings** — all approved bookings, latest modified first, with the "Show Incomplete Bookings" toggle
  - **Waiting for Approval** — admin only, with the All / Pending / Approved / Rejected dropdown. Pending rows can be approved or rejected (with confirmation), rejected rows can be sent for approval again
  - **Deleted** — latest deleted first, with Restore and Duplicate
- Table columns as per spec — Lead Pax filter, Travel/Booking date filter + sort, Service filter (grouped, with select/deselect all), Booking/Payment status swap, Amount sort, owner avatars with name tooltips, Voucher, Tasks, and state-based action menus
- Select mode from More Actions — pick multiple bookings and Download / Merge / Delete them
- Pagination — rows per page, "Showing x-y of N Bookings", page switcher with ellipsis
- Booking Calendar (timeline) — week navigation, day-wise OS/Limitless counts, event cards with the You Got / You Gave / Reschedule / Change Status / Edit / Delete menu, and the status legend

All data is mocked in `src/data.js`, so every action (approve, delete, restore, filters, etc.) works right in the browser without a backend. Actions whose screens weren't part of this Figma (edit, payment recording, vouchers) show a toast so you can see they're wired up.

## Round 2 additions

**API integration** — all data now comes from the MockAPI (no local fallback):

- `src/api/` — fetch client, bookings/payments modules, mappers (normalises the API's two date formats and maps `serviceStatus` → approval state)
- `src/hooks/` — `useBookings` / `usePayments`; every mutation refetches so the server stays the single source of truth
- Loading (spinner), error (message + Retry), and empty states on the table
- Payment Status pills and the Net / You Give / You Get pills are **computed live** from bookings + payment records, not read from stored fields

**Record Payment sidesheet** — opens from the ₹ button on any row:

- Auto-generated PI-XXXXX / PO-XXXXX id (min 2 letters + 2 digits), Customer/Vendor radios with prefilled names, date (defaults today), amount (prefilled with outstanding due), currency, mode, UTR, notes
- Collapsible additional entries (Deposit/Incentive, Cashback, Bank Charges), "+ Record as Advance Payment" with confirmation, attachment picker with thumbnail/delete
- One booking → many payment records; status recalculates after every record (cumulative vs total due)
- "View payments" (eye button) lists all records per booking with View (read-only sheet) and Edit ("Update Payment")
- Status pill tooltip on hover: customer and vendor ₹paid / ₹pending split

**Known API limitation (reported to the team):** the 15 seeded bookings were imported without a server `ID`, so `PUT/DELETE /Bookings/:id` cannot address them (404). The app shows a clear message when you try; newly created bookings (e.g. via Duplicate) have IDs and update/delete end-to-end.

## Tools used

Being upfront: I used **Claude** (Anthropic's AI) to help build this, working against the Figma and Notion specs, and **Vercel** for deployment. Stack is React 18 + Vite with hand-written CSS — no UI library.

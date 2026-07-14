import { SERVICE_FILTER_GROUPS } from '../constants.js'

// Takes ALL bookings + the current filter settings, returns only the rows
// that should be visible, in the right order. Pure function (no React) —
// easy to read, easy to test, easy to change one rule at a time.

// Build a lookup: filter checkbox key → which API service names it allows.
// e.g. 'flights' → ['Flights'], 'limitless' → ['Tours']
const KEY_TO_SERVICES = new Map()
for (const item of SERVICE_FILTER_GROUPS[0].items) KEY_TO_SERVICES.set(item.key, item.matches)
KEY_TO_SERVICES.set('limitless', SERVICE_FILTER_GROUPS[1].matches)

export function filterBookings(bookings, { tab, wfaView, filters, headFilters, sort, showIncomplete }) {
  // --- step 1: which tab are we on? ---
  // Bookings tab  → not deleted AND approved
  // WFA tab       → not deleted (all approval states show here)
  // Deleted tab   → only deleted ones
  let rows = bookings.filter((b) =>
    tab === 'deleted' ? b.deleted
      : tab === 'wfa' ? !b.deleted
      : !b.deleted && b.approval === 'approved'
  )

  // the WFA dropdown (All / Pending / Approved / Rejected)
  if (tab === 'wfa' && wfaView !== 'All') {
    rows = rows.filter((b) => b.approval === wfaView.toLowerCase())
  }

  // "Show Incomplete Bookings" toggle
  if (showIncomplete && tab === 'bookings') rows = rows.filter((b) => b.incomplete)

  // --- step 2: the filter card ---
  if (filters.type !== 'All Bookings') rows = rows.filter((b) => b.type === filters.type)

  // date ranges — ISO strings compare correctly with plain >= / <=
  if (filters.bookingFrom) rows = rows.filter((b) => b.bookingDate >= filters.bookingFrom)
  if (filters.bookingTo) rows = rows.filter((b) => b.bookingDate <= filters.bookingTo)
  if (filters.travelFrom) rows = rows.filter((b) => b.travelDate >= filters.travelFrom)
  if (filters.travelTo) rows = rows.filter((b) => b.travelDate <= filters.travelTo)

  // owner multi-select: keep row if its owner was picked
  if (filters.owners.primary.length) {
    rows = rows.filter((b) => filters.owners.primary.includes(b.owner))
  }

  // the big search box: matches booking code, passenger name, or amount
  if (filters.query.trim()) {
    const q = filters.query.trim().toLowerCase()
    rows = rows.filter((b) =>
      b.id.toLowerCase().includes(q) ||
      b.leadPax.toLowerCase().includes(q) ||
      String(b.totalAmount).includes(q)
    )
  }

  // --- step 3: filters inside table headers ---
  // Lead Pax text filter
  if (headFilters.pax.trim()) {
    const q = headFilters.pax.trim().toLowerCase()
    rows = rows.filter((b) => b.leadPax.toLowerCase().includes(q))
  }

  // Service checkboxes
  if (headFilters.services.length) {
    // collect every service name the ticked checkboxes allow
    const allowed = new Set(headFilters.services.flatMap((k) => KEY_TO_SERVICES.get(k) ?? []))
    // "Others" means: any service we don't have a checkbox for
    const known = new Set([...KEY_TO_SERVICES.values()].flat())
    const allowOthers = headFilters.services.includes('others')
    rows = rows.filter((b) => allowed.has(b.service) || (allowOthers && !known.has(b.service)))
  }

  // --- step 4: sorting ---
  const dir = sort.dir === 'asc' ? 1 : -1
  if (sort.field === 'amount') {
    rows = [...rows].sort((a, b) => (a.totalAmount - b.totalAmount) * dir)
  } else if (sort.field === 'date') {
    // sort by whichever date the column is currently showing
    const f = headFilters.dateMode === 'booking' ? 'bookingDate' : 'travelDate'
    rows = [...rows].sort((a, b) => a[f].localeCompare(b[f]) * dir)
  } else {
    // default order from the spec: latest modified first
    rows = [...rows].sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
  }

  return rows
}

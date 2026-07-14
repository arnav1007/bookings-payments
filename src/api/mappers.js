// "Mappers" turn raw API records into clean objects the UI understands.
// If the API renames a field tomorrow, this is the ONLY file to fix.

// The API mixes two date styles: "01-06-2025" (DD-MM-YYYY) and "2025-06-01".
// We convert everything to "YYYY-MM-DD" so dates compare and sort correctly.
const toISO = (d) => {
  if (!d) return ''
  const [a, b, c] = d.split('-')
  return a.length === 4 ? d : `${c}-${b}-${a}` // already ISO? keep it. else flip it
}

// which icon to show for each service coming from the API
const SERVICE_ICON = {
  Flights: 'flight',
  Accommodation: 'hotel',
  Transportation: 'bus',
  Tours: 'globe',
  Visa: 'visa',
  'Attraction Tickets': 'ticket',
}

// The API has no separate "approval" field, so we treat serviceStatus as it:
// Confirmed → approved, Pending → waiting for approval, Cancelled → rejected.
const APPROVAL_FROM_STATUS = { Confirmed: 'approved', Pending: 'pending', Cancelled: 'rejected' }

export function mapBooking(raw) {
  return {
    // key = unique id for React lists. Some seed rows have no server ID
    // (known API issue) so we fall back to the booking code.
    key: raw.ID ?? raw.bookingId,
    serverId: raw.ID ?? null, // needed for PUT/DELETE — null on old seed rows
    id: raw.bookingId,        // the "BK-00001" code shown in the table
    leadPax: raw.leadPax,
    customer: { id: raw.customerId, name: raw.customerName },
    vendor: { id: raw.vendorId, name: raw.vendorName },
    service: raw.service,
    serviceIcon: SERVICE_ICON[raw.service] || 'grid', // unknown service → generic icon
    bookingDate: toISO(raw.bookingDate),
    travelDate: toISO(raw.travelDate),
    // Per Ciergo's instruction we use R1's naming: the API's "On Ground"
    // is shown and filtered as "One Stop". (Schema alignment comes later.)
    type: raw.bookingType === 'On Ground' ? 'One Stop' : raw.bookingType,
    owner: raw.bookingOwner,
    approval: APPROVAL_FROM_STATUS[raw.serviceStatus] || 'approved',
    apiPaymentStatus: raw.paymentStatus, // what the API says (we compute our own)
    totalAmount: raw.totalAmount,
    // money already paid/owed when the record was created (opening balance)
    customerPaid: raw.customerPaid,
    customerDue: raw.customerDue,
    vendorPaid: raw.vendorPaid,
    vendorDue: raw.vendorDue,
    currency: raw.currency || 'INR',
    incomplete: !!raw.isIncomplete, // !! turns anything into true/false
    deleted: !!raw.isDeleted,
    createdAt: toISO(raw.createdAt),
    modifiedAt: toISO(raw.modifiedAt),
  }
}

export function mapPayment(raw) {
  return {
    // The Payments API's id field is lowercase "id" (Bookings uses "ID").
    // Read the lowercase one, or Edit would PUT to /Payments/undefined.
    key: raw.id,
    serverId: raw.id,
    paymentId: raw.paymentId,   // "PI-8T2Z5" style code
    bookingId: raw.bookingId,   // which booking this payment belongs to
    party: raw.party,           // 'customer' (money in) or 'vendor' (money out)
    partyName: raw.partyName,
    date: raw.date,
    amount: Number(raw.amount) || 0, // make sure it's a number, never text
    currency: raw.currency || 'INR',
    mode: raw.mode,             // Cash / Bank Transfer / UPI / Cheque / Card
    reference: raw.reference || '',
    notes: raw.notes || '',
    entries: raw.entries || {}, // deposit / cashback / bank charges
    isAdvance: !!raw.isAdvance,
    attachment: raw.attachment || null, // { name, type, size } of uploaded file
    status: raw.status || 'Completed',
    createdAt: raw.createdAt,
  }
}

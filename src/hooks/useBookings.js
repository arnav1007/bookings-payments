import { useCallback } from 'react'
import { bookingsApi } from '../api/bookings.api.js'
import { useAsync } from './useAsync.js'

// The bookings list plus every action a row can do to a booking.
// Pattern used everywhere: do the API call, then refetch the list —
// so the screen always shows exactly what the server has.
export function useBookings() {
  const { data, loading, error, refetch } = useAsync(useCallback(bookingsApi.list, []))

  const mutate = async (action) => {
    await action() // if the API call fails, the error bubbles up (App shows a toast)
    await refetch()
  }

  return {
    bookings: data ?? [],
    loading,
    error,
    refetch,

    // approval actions just change serviceStatus (our approval field)
    approve: (b) => mutate(() => bookingsApi.update(b, { serviceStatus: 'Confirmed' })),
    reject: (b) => mutate(() => bookingsApi.update(b, { serviceStatus: 'Cancelled' })),
    sendForApproval: (b) => mutate(() => bookingsApi.update(b, { serviceStatus: 'Pending' })),

    // "delete" in the UI is a soft delete — the record stays, flag flips.
    // That's what makes the Deleted tab + Restore possible.
    softDelete: (b) => mutate(() => bookingsApi.update(b, { isDeleted: true })),
    restore: (b) => mutate(() => bookingsApi.update(b, { isDeleted: false })),

    // real DELETE — only offered inside the Deleted tab
    removePermanently: (b) => mutate(() => bookingsApi.removePermanently(b)),

    // copy a booking: same details, fresh payment state, "-C" on the code
    duplicate: (b) =>
      mutate(() =>
        bookingsApi.create({
          bookingId: `${b.id}-C`,
          leadPax: b.leadPax,
          customerId: b.customer.id, customerName: b.customer.name,
          vendorId: b.vendor.id, vendorName: b.vendor.name,
          service: b.service,
          bookingDate: b.bookingDate, travelDate: b.travelDate,
          bookingType: b.type, bookingOwner: b.owner,
          serviceStatus: 'Confirmed', paymentStatus: 'Pending',
          totalAmount: b.totalAmount,
          customerPaid: 0, customerDue: b.totalAmount, // nothing paid yet on the copy
          vendorPaid: 0, vendorDue: b.vendorDue + b.vendorPaid,
          currency: b.currency, isIncomplete: b.incomplete, isDeleted: false,
          createdAt: new Date().toISOString().slice(0, 10),  // today as YYYY-MM-DD
          modifiedAt: new Date().toISOString().slice(0, 10),
        })
      ),
  }
}

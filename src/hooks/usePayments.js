import { useCallback, useMemo } from 'react'
import { paymentsApi } from '../api/payments.api.js'
import { useAsync } from './useAsync.js'

// Everything about payments: the list from the API, payments grouped
// per booking, and the money math that decides the status pill.
export function usePayments() {
  const { data, loading, error, refetch } = useAsync(useCallback(paymentsApi.list, []))
  const payments = data ?? [] // ?? means: if data is null, use an empty array

  // Group payments by booking code, e.g. "BK-00001" → [payment, payment]
  // useMemo = only recompute when the payments list actually changes.
  const byBooking = useMemo(() => {
    const map = new Map()
    for (const p of payments) {
      if (!map.has(p.bookingId)) map.set(p.bookingId, [])
      map.get(p.bookingId).push(p)
    }
    console.log("byBooking:",map)
    return map
  }, [payments])


  // The money summary for ONE booking. Used by the status pill, the
  // tooltip, and the sidesheet's prefilled amount.
  const summarise = (booking) => {
    const rows = byBooking.get(booking.id) ?? []

    // add up recorded payments for one side (advances don't count
    // towards the due amount — they're extra money on account)
    const sum = (party) =>
      rows.filter((p) => p.party === party && !p.isAdvance)
          .reduce((total, p) => total + p.amount, 0)

    // booking fields = what was already paid before this app existed,
    // recorded payments get added on top
    const customerPaid = booking.customerPaid + sum('customer')
    const vendorPaid = booking.vendorPaid + sum('vendor')

    // full bill for each side = already paid + still due
    const customerTotal = booking.customerPaid + booking.customerDue
    const vendorTotal = booking.vendorPaid + booking.vendorDue

    return {
      customerPaid,
      customerPending: Math.max(0, customerTotal - customerPaid), // never negative
      vendorPaid,
      vendorPending: Math.max(0, vendorTotal - vendorPaid),
      // status rule from the brief:
      // nothing paid → Pending, part paid → Partially Paid, all paid → Paid
      status:
        customerPaid <= 0 ? 'Pending'
        : customerPaid < customerTotal ? 'Partially Paid'
        : 'Paid',
    }
  }

  // save a new payment, then reload the list so every pill updates
  const record = async (payload) => {
    const created = await paymentsApi.create(payload)
    await refetch()
    return created
  }

  // edit an existing payment, then reload
  const update = async (serverId, patch) => {
    const updated = await paymentsApi.update(serverId, patch)
    await refetch()
    return updated
  }

  return { payments, byBooking, summarise, record, update, loading, error, refetch }
}

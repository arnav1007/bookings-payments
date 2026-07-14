import { api } from './client.js'
import { mapBooking } from './mappers.js'

// All booking API calls in one place. Each function is one HTTP request.

// KNOWN API ISSUE: the 15 seeded bookings have no server "ID" field,
// so /Bookings/:id gives 404 for them — they simply can't be updated
// or deleted. We throw a clear message instead of a confusing 404.
// Bookings created through the app DO get an ID and work fine.
const assertWritable = (booking) => {
  if (!booking.serverId) {
    throw new Error(
      `"${booking.id}" is a legacy seed record without a server ID — it can't be updated until the API data is reseeded.`
    )
  }
}

export const bookingsApi = {
  // GET /Bookings → array of clean booking objects
  list: async () => (await api.get('/Bookings')).map(mapBooking),

  // POST /Bookings → create a new booking (server assigns the ID)
  create: async (payload) => mapBooking(await api.post('/Bookings', payload)),

  // PUT /Bookings/:id → change some fields (approve, soft-delete, etc.)
  update: async (booking, patch) => {
    assertWritable(booking)
    return mapBooking(await api.put(`/Bookings/${booking.serverId}`, patch))
  },

  // DELETE /Bookings/:id → gone for real (used by "Delete Permanently")
  removePermanently: async (booking) => {
    assertWritable(booking)
    return api.delete(`/Bookings/${booking.serverId}`)
  },
}

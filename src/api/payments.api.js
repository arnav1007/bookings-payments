import { api } from './client.js'
import { mapPayment } from './mappers.js'

// All payment API calls. Payments are always created by this app,
// so they always have a server ID (no legacy problem here).
export const paymentsApi = {
  // GET /Payments → every payment record (we group them per booking later)
  list: async () => (await api.get('/Payments')).map(mapPayment),

  // POST /Payments → save a new payment from the sidesheet
  create: async (payload) => mapPayment(await api.post('/Payments', payload)),

  // PUT /Payments/:id → used by the Edit ("Update Payment") flow
  update: async (serverId, patch) => mapPayment(await api.put(`/Payments/${serverId}`, patch)),
}

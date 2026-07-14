import I from '../../Icons.jsx'
import { inr, shortDate } from '../../utils/format.js'

// "View Payments" — all payment records for one booking.
export default function PaymentsList({ booking, payments, onView, onEdit, onClose }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 'min(720px, 94vw)' }}>
        <div className="modal-head">
          <div className="modal-title">Payments — {booking.id}</div>
          <button className="modal-x" onClick={onClose}><I.cross size={17} /></button>
        </div>

        {payments.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13, padding: '26px 0 10px' }}>
            No payments recorded against this booking yet.
          </p>
        ) : (
          <table className="pay-table" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th>Payment ID</th><th>Date</th><th>Amount</th><th>Mode</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.key}>
                  <td className="cell-id">{p.paymentId}{p.isAdvance ? ' · adv' : ''}</td>
                  <td>{shortDate(p.date)}</td>
                  <td>{inr(p.amount)}</td>
                  <td>{p.mode}</td>
                  <td><span className="status-pill paid">{p.status}</span></td>
                  <td>
                    <button className="link-btn" onClick={() => onView(p)}>View</button>
                    <button className="link-btn" onClick={() => onEdit(p)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

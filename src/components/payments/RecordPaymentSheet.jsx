import { useMemo, useRef, useState } from 'react'
import I from '../../Icons.jsx'
import { PAYMENT_MODES, CURRENCIES } from '../../constants.js'
import { generatePaymentId } from '../../utils/paymentId.js'
import { today } from '../../utils/format.js'
import { ConfirmDialog } from '../ui.jsx'

const ENTRY_TYPES = [
  { key: 'deposit', label: 'Deposit / Incentive' },
  { key: 'cashback', label: 'Cashback' },
  { key: 'bankCharges', label: 'Bank Charges' },
]

function CollapsibleEntry({ label, value, onChange }) {
  const [open, setOpen] = useState(!!value)
  return (
    <div className="collapse-row">
      <button type="button" className="collapse-head" onClick={() => setOpen(!open)}>
        {label}
        <span className="plus">{open ? <I.chevD size={15} /> : <I.plus size={15} />}</span>
      </button>
      {open && (
        <div className="collapse-body">
          <input className="sheet-input" type="number" min="0" placeholder="Amount"
            value={value?.amount ?? ''}
            onChange={(e) => onChange({ ...value, amount: e.target.value })} />
          <input className="sheet-input" placeholder="Reference"
            value={value?.reference ?? ''}
            onChange={(e) => onChange({ ...value, reference: e.target.value })} />
        </div>
      )}
    </div>
  )
}

// One component, three modes:
//   'record' → blank form, footer says "Record Payment" (POST)
//   'edit'   → prefilled with an existing payment, footer "Update Payment" (PUT)
//   'view'   → same but everything disabled (read-only)
export default function RecordPaymentSheet({ booking, summary, mode = 'record', payment, onSubmit, onClose }) {
  const readOnly = mode === 'view'
  const fileRef = useRef(null) // handle to the hidden <input type=file>
  const [confirmAdvance, setConfirmAdvance] = useState(false)
  const [saving, setSaving] = useState(false) // disables the button while the API call runs

  // the whole form lives in one object; editing? start from the existing payment
  const [form, setForm] = useState(() => payment ?? {
    party: 'customer',                        // Customer selected by default
    date: today(),                            // brief: date defaults to today
    amount: summary?.customerPending ?? '',   // brief: prefill with outstanding due
    currency: booking.currency || 'INR',
    mode: 'Bank Transfer',
    reference: '',
    notes: '',
    entries: {},                              // deposit / cashback / bank charges
    isAdvance: false,
    attachment: null,
  })

  // PI-XXXXX or PO-XXXXX. useMemo = generate once, don't change on every keystroke.
  // Only regenerates when the Customer/Vendor radio flips (PI ↔ PO prefix).
  const paymentId = useMemo(
    () => payment?.paymentId ?? generatePaymentId(form.party),
    [payment, form.party] // eslint-disable-line react-hooks/exhaustive-deps
  )

  // change one field of the form, keep the rest
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  // radio switch also re-prefills the amount with THAT side's due
  const switchParty = (party) =>
    setForm((f) => ({
      ...f,
      party,
      amount: party === 'customer' ? summary?.customerPending ?? '' : summary?.vendorPending ?? '',
    }))

  // file picked → we keep its name/type/size (the API can't store real files)
  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (file) set('attachment', { name: file.name, type: file.type, size: file.size })
    e.target.value = '' // reset so picking the same file again still triggers
  }

  // build the final payment object and hand it to App (which calls the API)
  const submit = async (asAdvance = false) => {
    setSaving(true)
    try {
      await onSubmit({
        paymentId,
        bookingId: booking.id,
        party: form.party,
        partyName: form.party === 'customer' ? booking.customer.name : booking.vendor.name,
        date: form.date,
        amount: Number(form.amount) || 0,
        currency: form.currency,
        mode: form.mode,
        reference: form.reference,
        notes: form.notes,
        entries: form.entries,
        isAdvance: asAdvance || form.isAdvance,
        attachment: form.attachment,
        status: 'Completed',
        createdAt: today(),
      })
    } finally {
      setSaving(false)
    }
  }

  // button is enabled only with a positive amount + a date, and not mid-save
  const canSubmit = Number(form.amount) > 0 && form.date && !saving

  return (
    <>
      <div className="sheet-overlay" onMouseDown={onClose} />
      <aside className={'sidesheet' + (readOnly ? ' readonly' : '')}>
        <div className="sheet-head">
          <div style={{ flex: 1 }}>
            <div className="sheet-title">{paymentId}</div>
            <div className="sheet-sub">Booking ID: {booking.id}</div>
          </div>
          <button className="modal-x" onClick={onClose}><I.cross size={17} /></button>
        </div>

        <div className="sheet-body">
          <div className="radio-row">
            {['customer', 'vendor'].map((p) => (
              <label key={p} className={'radio-opt' + (form.party === p ? ' on' : '')}
                onClick={() => !readOnly && !payment && switchParty(p)}>
                <span className="radio-dot" />
                {p === 'customer' ? 'Customer' : 'Vendor'}
              </label>
            ))}
          </div>
          <div className="party-name">
            {form.party === 'customer' ? booking.customer.name : booking.vendor.name}
          </div>

          <div className="sheet-row2">
            <div className="sheet-field">
              <label>Payment Date</label>
              <input className="sheet-input" type="date" value={form.date}
                onChange={(e) => set('date', e.target.value)} disabled={readOnly} />
            </div>
            <div className="sheet-field">
              <label>Amount</label>
              <input className="sheet-input" type="number" min="0" value={form.amount}
                onChange={(e) => set('amount', e.target.value)} disabled={readOnly} />
            </div>
          </div>

          <div className="sheet-row2">
            <div className="sheet-field">
              <label>Currency</label>
              <select className="sheet-input" value={form.currency}
                onChange={(e) => set('currency', e.target.value)} disabled={readOnly}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="sheet-field">
              <label>Payment Mode</label>
              <select className="sheet-input" value={form.mode}
                onChange={(e) => set('mode', e.target.value)} disabled={readOnly}>
                {PAYMENT_MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="sheet-field">
            <label>Transaction Reference / UTR</label>
            <input className="sheet-input" placeholder="Enter reference number" value={form.reference}
              onChange={(e) => set('reference', e.target.value)} disabled={readOnly} />
          </div>

          <div className="sheet-field">
            <label>Notes</label>
            <textarea className="sheet-input" placeholder="Add any notes" value={form.notes}
              onChange={(e) => set('notes', e.target.value)} disabled={readOnly} />
          </div>

          <div className="sheet-field">
            <label>Additional Entries</label>
            {ENTRY_TYPES.map((t) => (
              <CollapsibleEntry key={t.key} label={t.label} value={form.entries[t.key]}
                onChange={(v) => set('entries', { ...form.entries, [t.key]: v })} />
            ))}
          </div>

          {!readOnly && mode === 'record' && (
            <button type="button" className="btn-advance" onClick={() => setConfirmAdvance(true)}>
              + Record as Advance Payment
            </button>
          )}
          {form.isAdvance && <div className="party-name">Advance payment</div>}

          <div className="sheet-field">
            <label>Attachment</label>
            {form.attachment ? (
              <div className="attach-chip">
                <I.content size={15} />
                {form.attachment.name}
                {!readOnly && (
                  <button className="cx" onClick={() => set('attachment', null)}><I.cross size={13} /></button>
                )}
              </div>
            ) : (
              !readOnly && (
                <>
                  <button type="button" className="attach-btn" onClick={() => fileRef.current?.click()}>
                    <I.upload size={15} /> Attach Screenshot / Document
                  </button>
                  <input ref={fileRef} type="file" hidden onChange={onFile} />
                </>
              )
            )}
          </div>
        </div>

        <div className="sheet-foot">
          <button className="btn-cancel" onClick={onClose}>{readOnly ? 'Close' : 'Cancel'}</button>
          {!readOnly && (
            <button className="btn-record" disabled={!canSubmit} onClick={() => submit(false)}>
              {saving ? 'Saving…' : mode === 'edit' ? 'Update Payment' : 'Record Payment'}
            </button>
          )}
        </div>
      </aside>

      {confirmAdvance && (
        <ConfirmDialog
          text={<>Record this as an <b>advance payment</b> against {form.party === 'customer' ? booking.customer.name : booking.vendor.name}?</>}
          confirmLabel="Yes, Record Advance"
          tone="purple"
          onCancel={() => setConfirmAdvance(false)}
          onConfirm={() => { setConfirmAdvance(false); submit(true) }}
        />
      )}
    </>
  )
}

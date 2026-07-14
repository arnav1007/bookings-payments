import { useState } from 'react'
import I from '../Icons.jsx'
import { SERVICE_FILTER_GROUPS } from '../constants.js'
import { inr, shortDate } from '../utils/format.js'
import { Checkbox, Menu, useClickOutside } from './ui.jsx'

// same owner name → always the same avatar colour (sum of letters picks one)
const AVATAR_COLORS = ['#E5484D', '#8E4EC6', '#3E63DD', '#0091FF', '#2E9E44', '#B7860B']
const avatarColor = (name = '') =>
  AVATAR_COLORS[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % AVATAR_COLORS.length]

// "Nitin Singh" → "NS"
const initials = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

// which colour a status pill gets (green / amber / amber)
const statusClass = (s) =>
  ['Paid', 'Completed', 'Confirmed'].includes(s) ? 'paid'
  : ['Partially Paid', 'On Trip'].includes(s) ? 'partial'
  : 'pending'

// what to show when the header is swapped to "Booking Status"
const bookingStatusOf = (b) =>
  b.approval === 'pending' ? 'Pending' : b.approval === 'rejected' ? 'Cancelled' : 'Confirmed'

// ---------- header popovers ---------------------------------------------------
function DatePop({ onClose, value, onApply }) {
  const ref = useClickOutside(onClose)
  const [mode, setMode] = useState(value)
  return (
    <div className="hd-pop" ref={ref} onClick={(e) => e.stopPropagation()}>
      {['travel', 'booking'].map((m) => (
        <label key={m} className="fp-row" onClick={() => setMode(m)}>
          <Checkbox on={mode === m} onChange={() => setMode(m)} />
          {m === 'travel' ? 'Travel Date' : 'Booking Date'}
        </label>
      ))}
      <div className="fp-foot">
        <button className="btn-ghost-ic" onClick={() => setMode('travel')}><I.refresh size={15} /></button>
        <button className="btn-apply" onClick={() => { onApply(mode); onClose() }}>Apply</button>
      </div>
    </div>
  )
}

function ServicePop({ onClose, selected, onApply }) {
  const ref = useClickOutside(onClose)
  const group = SERVICE_FILTER_GROUPS[0]
  const allKeys = [...group.items.map((i) => i.key), 'limitless']
  const [sel, setSel] = useState(selected.length ? selected : allKeys)
  const toggle = (k) => setSel(sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k])
  const allOn = sel.length === allKeys.length
  return (
    <div className="hd-pop" ref={ref} style={{ minWidth: 250 }} onClick={(e) => e.stopPropagation()}>
      <div className="fp-scroll">
        <label className="fp-group-hd">
          <Checkbox
            on={group.items.every((i) => sel.includes(i.key))}
            onChange={(on) => setSel(on
              ? [...new Set([...sel, ...group.items.map((i) => i.key)])]
              : sel.filter((k) => !group.items.some((i) => i.key === k)))}
          />
          Other Services
        </label>
        {group.items.map((it) => {
          const Ic = I[it.icon]
          return (
            <label className="fp-row" key={it.key} onClick={() => toggle(it.key)}>
              <Checkbox on={sel.includes(it.key)} onChange={() => toggle(it.key)} />
              <span className="svc-mini"><Ic size={15} /></span>
              {it.label}
            </label>
          )
        })}
        <label className="fp-group-hd" style={{ borderTop: '1px solid var(--line)' }}>
          <Checkbox on={sel.includes('limitless')} onChange={() => toggle('limitless')} />
          Limitless
        </label>
      </div>
      <div className="fp-foot">
        <button className="btn-lite" onClick={() => setSel(allOn ? [] : allKeys)}>
          {allOn ? 'Deselect All' : 'Select All'}
        </button>
        <button className="btn-ghost-ic" onClick={() => setSel(allKeys)}><I.refresh size={15} /></button>
        <button className="btn-apply" onClick={() => { onApply(sel); onClose() }}>Apply</button>
      </div>
    </div>
  )
}

function LeadPaxPop({ onClose, value, onApply }) {
  const ref = useClickOutside(onClose)
  const [q, setQ] = useState(value)
  return (
    <div className="hd-pop" ref={ref} style={{ minWidth: 230 }} onClick={(e) => e.stopPropagation()}>
      <div className="fp-row" style={{ borderBottom: '1px solid var(--line-soft)' }}>
        <I.search size={15} />
        <input
          autoFocus placeholder="Filter by Lead Pax" value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ border: 'none', outline: 'none', flex: 1, fontSize: 13 }}
        />
      </div>
      <div className="fp-foot">
        <button className="btn-ghost-ic" onClick={() => setQ('')}><I.refresh size={15} /></button>
        <button className="btn-apply" onClick={() => { onApply(q); onClose() }}>Apply</button>
      </div>
    </div>
  )
}

// ---------- status pill with paid/pending tooltip ------------------------------
function StatusPill({ status, summary }) {
  return (
    <span className="pill-tip">
      <span className={'status-pill ' + statusClass(status)}>{status}</span>
      {summary && (
        <span className="tip">
          Customer: <b>{inr(summary.customerPaid)}</b> paid / <b>{inr(summary.customerPending)}</b> pending<br />
          Vendor: <b>{inr(summary.vendorPaid)}</b> paid / <b>{inr(summary.vendorPending)}</b> pending
        </span>
      )}
    </span>
  )
}

// ---------- table ---------------------------------------------------------------
export default function BookingsTable({
  rows, tab, wfaView, selectMode, selected, setSelected,
  sort, setSort, headFilters, setHeadFilters, statusMode, setStatusMode,
  summarise, onRowAction,
}) {
  const [pop, setPop] = useState(null)
  const [menuFor, setMenuFor] = useState(null)

  const isDeleted = tab === 'deleted'
  const isWfa = tab === 'wfa'
  const showVoucherTasks = !(isWfa && wfaView === 'Rejected')

  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.key))
  const toggleAll = () => setSelected(allSelected ? [] : rows.map((r) => r.key))
  const toggleRow = (k) => setSelected(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k])

  const sortIcon = (field) => (
    <span className="th-ic" title="Sort"
      onClick={() => setSort({ field, dir: sort.field === field && sort.dir === 'asc' ? 'desc' : 'asc' })}>
      <I.sort size={14} />
    </span>
  )

  // the "..." menu changes depending on where the row lives:
  // Deleted tab → Restore/Duplicate/Delete-forever
  // WFA rejected → Send for Approval again, WFA pending → Edit/Delete/Duplicate
  // normal approved row → Edit/Delete/Link/Duplicate
  const rowMenuItems = (b) => {
    if (isDeleted) return [
      { label: 'Restore', icon: 'restore', onClick: () => onRowAction('restore', b) },
      { label: 'Duplicate', icon: 'copy', onClick: () => onRowAction('duplicate', b) },
      { label: 'Delete Permanently', icon: 'trash', tone: 'danger', onClick: () => onRowAction('hard-delete', b) },
    ]
    if (isWfa && b.approval === 'rejected') return [
      { label: 'Send for Approval', icon: 'sendApproval', onClick: () => onRowAction('send-approval', b) },
      { label: 'Delete', icon: 'trash', tone: 'danger', onClick: () => onRowAction('delete', b) },
      { label: 'Duplicate', icon: 'copy', onClick: () => onRowAction('duplicate', b) },
    ]
    if (isWfa && b.approval === 'pending') return [
      { label: 'Edit', icon: 'edit', tone: 'primary', onClick: () => onRowAction('edit', b) },
      { label: 'Delete', icon: 'trash', tone: 'danger', onClick: () => onRowAction('delete', b) },
      { label: 'Duplicate', icon: 'copy', onClick: () => onRowAction('duplicate', b) },
    ]
    return [
      { label: 'Edit', icon: 'edit', tone: 'primary', onClick: () => onRowAction('edit', b) },
      { label: 'Delete', icon: 'trash', tone: 'danger', onClick: () => onRowAction('delete', b) },
      { label: 'Link', icon: 'link', onClick: () => onRowAction('link', b) },
      { label: 'Duplicate', icon: 'copy', onClick: () => onRowAction('duplicate', b) },
    ]
  }

  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {selectMode && <th style={{ width: 44 }}><Checkbox on={allSelected} onChange={toggleAll} /></th>}
            <th><span className="th-in">Booking ID</span></th>
            <th>
              <span className="th-in" style={{ position: 'relative' }}>
                Lead Pax
                <span className="th-ic" onClick={() => setPop(pop === 'pax' ? null : 'pax')} title="Filter">
                  <I.swap size={14} />
                </span>
                {pop === 'pax' && (
                  <LeadPaxPop value={headFilters.pax}
                    onApply={(v) => setHeadFilters({ ...headFilters, pax: v })}
                    onClose={() => setPop(null)} />
                )}
              </span>
            </th>
            <th>
              <span className="th-in" style={{ position: 'relative' }}>
                {headFilters.dateMode === 'booking' ? 'Booking Date' : 'Travel Date'}
                <span className="th-ic" onClick={() => setPop(pop === 'date' ? null : 'date')} title="Filter">
                  <I.filter size={13} />
                </span>
                {sortIcon('date')}
                {pop === 'date' && (
                  <DatePop value={headFilters.dateMode}
                    onApply={(v) => setHeadFilters({ ...headFilters, dateMode: v })}
                    onClose={() => setPop(null)} />
                )}
              </span>
            </th>
            <th>
              <span className="th-in" style={{ position: 'relative' }}>
                Service
                <span className="th-ic" onClick={() => setPop(pop === 'service' ? null : 'service')} title="Filter">
                  <I.filter size={13} />
                </span>
                {pop === 'service' && (
                  <ServicePop selected={headFilters.services}
                    onApply={(v) => setHeadFilters({ ...headFilters, services: v })}
                    onClose={() => setPop(null)} />
                )}
              </span>
            </th>
            <th>
              <span className="th-in">
                {statusMode === 'payment' ? 'Payment Status' : 'Booking Status'}
                <span className="th-ic" title="Swap Booking / Payment Status"
                  onClick={() => setStatusMode(statusMode === 'payment' ? 'booking' : 'payment')}>
                  <I.swap size={14} />
                </span>
              </span>
            </th>
            <th><span className="th-in">Amount {sortIcon('amount')}</span></th>
            <th><span className="th-in">Owner</span></th>
            {showVoucherTasks && <th><span className="th-in">Voucher</span></th>}
            {showVoucherTasks && <th><span className="th-in">Tasks</span></th>}
            <th><span className="th-in">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const SvcIc = I[b.serviceIcon]
            // money summary decides the pill; rule from the spec:
            // unapproved bookings can only ever show "Pending"
            const summary = summarise(b)
            const status = statusMode === 'payment'
              ? (isWfa && b.approval !== 'approved' ? 'Pending' : summary.status)
              : bookingStatusOf(b)
            // rejected rows show "--" instead of voucher/tasks
            const showDash = isWfa && b.approval === 'rejected'
            return (
              <tr key={b.key}>
                {selectMode && <td><Checkbox on={selected.includes(b.key)} onChange={() => toggleRow(b.key)} /></td>}
                <td className="cell-id">{b.id}</td>
                <td>{b.leadPax}</td>
                <td>{shortDate(headFilters.dateMode === 'booking' ? b.bookingDate : b.travelDate)}</td>
                <td>
                  <div className="svc">
                    {b.type === 'Limitless' ? (
                      <>
                        <span className="svc-name">{b.service}</span>
                        <span className="svc-tag">Limitless</span>
                      </>
                    ) : (
                      <>
                        <span className="svc-ic"><SvcIc size={16} /></span>
                        <span className="svc-name">{b.service}</span>
                      </>
                    )}
                  </div>
                </td>
                <td><StatusPill status={status} summary={summary} /></td>
                <td>{inr(b.totalAmount)}</td>
                <td>
                  <span className="owners">
                    <span className="owner-ava"
                      style={{ color: avatarColor(b.owner), border: `1.5px solid ${avatarColor(b.owner)}` }}>
                      {initials(b.owner)}
                      <span className="tip">{b.owner}</span>
                    </span>
                  </span>
                </td>
                {showVoucherTasks && (
                  <td>
                    {showDash ? <span className="muted-dash">--</span> : (
                      <span className="voucher-btn">
                        <button className="vb-doc" title="View voucher" onClick={() => onRowAction('voucher', b)}>
                          <I.voucher size={15} />
                        </button>
                        <button className="vb-chev" title="Voucher options" onClick={() => onRowAction('voucher-menu', b)}>
                          <I.chevD size={13} />
                        </button>
                      </span>
                    )}
                  </td>
                )}
                {showVoucherTasks && (
                  <td>
                    {showDash ? <span className="muted-dash">--</span> : (
                      <button className="task-btn empty" title="Add task" onClick={() => onRowAction('add-task', b)}>
                        <I.plus size={15} />
                      </button>
                    )}
                  </td>
                )}
                <td>
                  <span className="act-wrap">
                    {isWfa && b.approval === 'pending' && (
                      <>
                        <button className="act-btn approve" title="Approve" onClick={() => onRowAction('approve', b)}>
                          <I.check size={15} />
                        </button>
                        <button className="act-btn reject" title="Reject" onClick={() => onRowAction('reject', b)}>
                          <I.cross size={15} />
                        </button>
                      </>
                    )}
                    {!isDeleted && !(isWfa && b.approval !== 'approved') && (
                      <>
                        <button className="act-btn" title="Record payment" onClick={() => onRowAction('record-payment', b)}>
                          <I.rupee size={15} />
                        </button>
                        <button className="act-btn" title="View payments" onClick={() => onRowAction('view-payments', b)}>
                          <I.eye size={15} />
                        </button>
                      </>
                    )}
                    <button className="act-btn" title="More actions"
                      onClick={() => setMenuFor(menuFor === b.key ? null : b.key)}>
                      <I.dots size={15} />
                    </button>
                    {menuFor === b.key && (
                      <Menu items={rowMenuItems(b)} onClose={() => setMenuFor(null)}
                        style={{ top: 'calc(100% + 6px)', right: 0 }} />
                    )}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

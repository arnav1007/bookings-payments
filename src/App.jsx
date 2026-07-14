import { useMemo, useState } from 'react'
import I from './Icons.jsx'
import { CURRENT_USER } from './constants.js'
import { useBookings } from './hooks/useBookings.js'
import { usePayments } from './hooks/usePayments.js'
import { filterBookings } from './utils/filterBookings.js'
import { Sidebar, TopBar } from './components/Chrome.jsx'
import { PageHead, FilterCard } from './components/Filters.jsx'
import BookingsTable from './components/Table.jsx'
import Pagination from './components/Pagination.jsx'
import CalendarView from './components/Calendar.jsx'
import RecordPaymentSheet from './components/payments/RecordPaymentSheet.jsx'
import PaymentsList from './components/payments/PaymentsList.jsx'
import { Loader, ErrorState, EmptyState } from './components/States.jsx'
import { Switch, ConfirmDialog, ListDropdown, Menu, Toast, useToast } from './components/ui.jsx'

const DEFAULT_FILTERS = {
  bookingFrom: '', bookingTo: '', travelFrom: '', travelTo: '',
  owners: { primary: [], secondary: [] },
  type: 'All Bookings', query: '', searchField: 'Booking ID',
}
const DEFAULT_HEAD = { pax: '', dateMode: 'travel', services: [] }
const WFA_OPTIONS = ['All', 'Pending', 'Approved', 'Rejected']

export default function App() {
  const bookingsStore = useBookings()
  const paymentsStore = usePayments()

  const [collapsed, setCollapsed] = useState(false)
  const [view, setView] = useState('list')
  const [tab, setTab] = useState('bookings')
  const [wfaView, setWfaView] = useState('All')
  const [wfaOpen, setWfaOpen] = useState(false)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [headFilters, setHeadFilters] = useState(DEFAULT_HEAD)
  const [sort, setSort] = useState({ field: null, dir: 'asc' })
  const [statusMode, setStatusMode] = useState('payment')
  const [showIncomplete, setShowIncomplete] = useState(false)
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState([])
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(6)
  const [confirm, setConfirm] = useState(null)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [sheet, setSheet] = useState(null)          // { mode, booking, payment? }
  const [paymentsFor, setPaymentsFor] = useState(null) // booking | null
  const [toastMsg, toast] = useToast()

  // page is "loading" / "broken" if either API call is
  const loading = bookingsStore.loading || paymentsStore.loading
  const loadError = bookingsStore.error || paymentsStore.error
  const retryAll = () => { bookingsStore.refetch(); paymentsStore.refetch() }

  // ---- derived data (computed from API data, never stored) ----

  // rows that survive the current tab + all filters, already sorted
  const filtered = useMemo(
    () => filterBookings(bookingsStore.bookings, { tab, wfaView, filters, headFilters, sort, showIncomplete }),
    [bookingsStore.bookings, tab, wfaView, filters, headFilters, sort, showIncomplete]
  )

  // the three pills at the top:
  // You Get  = money still coming from customers (approved bookings only)
  // You Give = money still owed to vendors
  // Net      = the difference
  const pills = useMemo(() => {
    const live = bookingsStore.bookings.filter((b) => !b.deleted && b.approval === 'approved')
    const youGet = live.reduce((t, b) => t + paymentsStore.summarise(b).customerPending, 0)
    const youGive = live.reduce((t, b) => t + paymentsStore.summarise(b).vendorPending, 0)
    return { youGet, youGive, net: youGet - youGive }
  }, [bookingsStore.bookings, paymentsStore.byBooking]) // eslint-disable-line react-hooks/exhaustive-deps

  // owner filter options = every unique owner name found in the data
  const ownerDirectory = useMemo(
    () => [...new Set(bookingsStore.bookings.map((b) => b.owner).filter(Boolean))].sort(),
    [bookingsStore.bookings]
  )

  // pagination math: which slice of the filtered rows is on this page
  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const safePage = Math.min(page, totalPages) // don't stay on page 5 if only 2 pages left
  const pageRows = filtered.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage)

  const resetAll = () => {
    setFilters(DEFAULT_FILTERS); setHeadFilters(DEFAULT_HEAD)
    setSort({ field: null, dir: 'asc' }); setPage(1)
  }
  const switchTab = (t) => { setTab(t); setPage(1); setSelected([]); setWfaView('All') }

  // ---- actions ----

  // run an API action; show a success toast if it worked, the error message if not
  const attempt = async (fn, okMsg) => {
    try { await fn(); okMsg && toast(okMsg) } catch (e) { toast(e.message) }
  }

  // every button on a table row ends up here — one lookup table of actions.
  // Destructive ones open a confirmation dialog first (setConfirm).
  const onRowAction = (action, b) => {
    const acts = {
      'record-payment': () => setSheet({ mode: 'record', booking: b }),
      'view-payments': () => setPaymentsFor(b),
      approve: () => setConfirm({
        text: <>Are you sure you want to approve this booking with ID <b>‘{b.id}’</b> ?</>,
        label: 'Yes, Approve', tone: 'green',
        run: () => attempt(() => bookingsStore.approve(b), `Booking ${b.id} approved`),
      }),
      reject: () => setConfirm({
        text: <>Are you sure you want to reject this booking with ID <b>‘{b.id}’</b> ?</>,
        label: 'Yes, Reject', tone: 'red',
        run: () => attempt(() => bookingsStore.reject(b), `Booking ${b.id} rejected`),
      }),
      'send-approval': () => setConfirm({
        text: <>Are you sure you want to send booking with ID <b>‘{b.id}’</b> for approval ?</>,
        label: 'Yes, Send for Approval', tone: 'purple',
        run: () => attempt(() => bookingsStore.sendForApproval(b), `Booking ${b.id} sent for approval`),
      }),
      delete: () => setConfirm({
        text: <>Are you sure you want to delete this booking with ID <b>‘{b.id}’</b> ?</>,
        label: 'Yes, Delete', tone: 'red',
        run: () => attempt(() => bookingsStore.softDelete(b), `Booking ${b.id} moved to Deleted`),
      }),
      'hard-delete': () => setConfirm({
        text: <>Permanently delete booking <b>‘{b.id}’</b>? This cannot be undone.</>,
        label: 'Yes, Delete Permanently', tone: 'red',
        run: () => attempt(() => bookingsStore.removePermanently(b), `Booking ${b.id} permanently deleted`),
      }),
      restore: () => attempt(() => bookingsStore.restore(b), `Booking ${b.id} restored`),
      duplicate: () => attempt(() => bookingsStore.duplicate(b), `Booking ${b.id} duplicated`),
      edit: () => toast(`Edit booking ${b.id}`),
      link: () => toast(`Link booking ${b.id}`),
      voucher: () => toast(`Viewing voucher for ${b.id}`),
      'voucher-menu': () => toast(`Voucher options for ${b.id}`),
      'add-task': () => toast(`Add task to ${b.id}`),
    }
    acts[action]?.()
  }

  // called by the sidesheet's footer button — decides create vs update
  const submitPayment = async (payload) => {
    if (sheet.mode === 'edit') {
      await paymentsStore.update(sheet.payment.serverId, payload)
      toast(`Payment ${payload.paymentId} updated`)
    } else {
      await paymentsStore.record(payload)
      toast(payload.isAdvance ? 'Advance payment recorded' : `Payment ${payload.paymentId} recorded`)
    }
    setSheet(null)
  }

  const bulkItems = [
    { label: 'Download', icon: 'download', onClick: () => toast(`Downloading ${selected.length} booking(s)`) },
    { label: 'Merge', icon: 'merge', onClick: () => toast(`Merging ${selected.length} booking(s)`) },
    {
      label: 'Delete', icon: 'trash', tone: 'danger',
      onClick: () => setConfirm({
        text: <>Are you sure you want to delete <b>{selected.length}</b> selected booking(s) ?</>,
        label: 'Yes, Delete', tone: 'red',
        run: () => attempt(async () => {
          const rows = bookingsStore.bookings.filter((b) => selected.includes(b.key))
          for (const b of rows) await bookingsStore.softDelete(b)
          setSelected([])
        }, 'Selected bookings moved to Deleted'),
      }),
    },
  ]

  return (
    <div className="app">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className="main">
        <TopBar view={view} onCrumb={() => setView('list')} />
        <div className="page">
          <PageHead pills={pills} view={view}
            onSwitchView={() => setView(view === 'list' ? 'calendar' : 'list')}
            onAction={(a) => a === 'select-mode'
              ? (setSelectMode(true), toast('Selection enabled — pick bookings, then use More Actions'))
              : toast('Upload bookings (TBD)')} />
          <FilterCard view={view} filters={filters} setFilters={setFilters}
            ownerDirectory={ownerDirectory} onReset={resetAll} />

          {view === 'calendar' ? (
            <CalendarView onPillAction={(a, ev) => toast(`${a.replace('-', ' ')} — ${ev.id}`)} />
          ) : (
            <div className="content-card">
              <div className="tabs-row">
                <button className={'tab' + (tab === 'bookings' ? ' active' : '')} onClick={() => switchTab('bookings')}>Bookings</button>
                <button className={'tab' + (tab === 'deleted' ? ' active' : '')} onClick={() => switchTab('deleted')}>Deleted</button>
                {CURRENT_USER.isAdmin && (
                  <button className={'tab' + (tab === 'wfa' ? ' active' : '')} onClick={() => switchTab('wfa')}>Waiting for Approval</button>
                )}
                {tab === 'wfa' && (
                  <div style={{ position: 'relative' }}>
                    <button className="wfa-select" onClick={() => setWfaOpen(true)}>
                      {wfaView}
                      <I.chevD size={15} style={{ color: '#565d6f' }} />
                    </button>
                    {wfaOpen && (
                      <ListDropdown options={WFA_OPTIONS} value={wfaView}
                        onSelect={(v) => { setWfaView(v); setPage(1) }}
                        onClose={() => setWfaOpen(false)}
                        style={{ top: 'calc(100% + 6px)', left: 10, minWidth: 190 }} />
                    )}
                  </div>
                )}
                <div className="tabs-right">
                  {selectMode && (
                    <div style={{ position: 'relative' }}>
                      <button className="btn-more" style={{ padding: '8px 6px 8px 14px' }} onClick={() => setBulkOpen(true)}>
                        {selected.length} selected
                        <span className="divider" />
                        <span className="chev"><I.chevD size={15} /></span>
                      </button>
                      {bulkOpen && <Menu items={bulkItems} onClose={() => setBulkOpen(false)} style={{ top: 'calc(100% + 6px)', right: 0 }} />}
                    </div>
                  )}
                  {selectMode && (
                    <button className="btn-lite" style={{ border: '1px solid var(--line)', borderRadius: 9, padding: '8px 12px', fontSize: 13 }}
                      onClick={() => { setSelectMode(false); setSelected([]) }}>
                      Done
                    </button>
                  )}
                  {tab === 'bookings' && (
                    <label className="toggle-row">
                      <Switch on={showIncomplete} onChange={(v) => { setShowIncomplete(v); setPage(1) }} />
                      Show Incomplete Bookings
                    </label>
                  )}
                  <span className="total-badge">Total <b>{filtered.length}</b></span>
                </div>
              </div>

              {loading ? (
                <Loader />
              ) : loadError ? (
                <ErrorState message={loadError} onRetry={retryAll} />
              ) : filtered.length === 0 ? (
                <EmptyState message={
                  bookingsStore.bookings.length === 0
                    ? 'No bookings available yet'
                    : 'No bookings match the current filters'
                } />
              ) : (
                <>
                  <BookingsTable
                    rows={pageRows} tab={tab} wfaView={wfaView}
                    selectMode={selectMode} selected={selected} setSelected={setSelected}
                    sort={sort} setSort={setSort}
                    headFilters={headFilters} setHeadFilters={setHeadFilters}
                    statusMode={statusMode} setStatusMode={setStatusMode}
                    summarise={paymentsStore.summarise}
                    onRowAction={onRowAction}
                  />
                  <Pagination page={safePage} setPage={setPage}
                    rowsPerPage={rowsPerPage} setRowsPerPage={setRowsPerPage}
                    total={filtered.length} />
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {sheet && (
        <RecordPaymentSheet
          booking={sheet.booking}
          summary={paymentsStore.summarise(sheet.booking)}
          mode={sheet.mode}
          payment={sheet.payment}
          onSubmit={submitPayment}
          onClose={() => setSheet(null)}
        />
      )}
      {paymentsFor && (
        <PaymentsList
          booking={paymentsFor}
          payments={paymentsStore.byBooking.get(paymentsFor.id) ?? []}
          onView={(p) => { setSheet({ mode: 'view', booking: paymentsFor, payment: p }); setPaymentsFor(null) }}
          onEdit={(p) => { setSheet({ mode: 'edit', booking: paymentsFor, payment: p }); setPaymentsFor(null) }}
          onClose={() => setPaymentsFor(null)}
        />
      )}
      {confirm && (
        <ConfirmDialog text={confirm.text} confirmLabel={confirm.label} tone={confirm.tone}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { confirm.run(); setConfirm(null) }} />
      )}
      <Toast msg={toastMsg} />
    </div>
  )
}

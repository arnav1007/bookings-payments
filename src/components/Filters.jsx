import { useState } from 'react'
import I from '../Icons.jsx'
import { BOOKING_TYPES } from '../constants.js'
import { inr, shortDate } from '../utils/format.js'
import { Checkbox, ListDropdown, Menu, useClickOutside } from './ui.jsx'

// ---- Summary pills + header actions ----------------------------------------
export function PageHead({ pills, view, onSwitchView, onAction }) {
  const { net, youGive, youGet } = pills
  const [moreOpen, setMoreOpen] = useState(false)
  return (
    <div className="page-head">
      <div className="pill">
        <span className="p-ic"><I.calc size={15} /></span>
        <span className="p-label">Net</span>
        <span className={'p-amt ' + (youGet >= youGive ? 'green' : 'red')}>{inr(Math.abs(net))}</span>
      </div>
      <div className="pill">
        <span className="p-ic red"><I.arrowOut size={15} /></span>
        <span className="p-label">You Give</span>
        <span className="p-amt red">{inr(youGive)}</span>
      </div>
      <div className="pill">
        <span className="p-ic green"><I.arrowIn size={15} /></span>
        <span className="p-label">You Get</span>
        <span className="p-amt green">{inr(youGet)}</span>
      </div>
      <div className="head-actions">
        {view === 'list' && (
          <div style={{ position: 'relative' }}>
            <button className="btn-more" onClick={() => setMoreOpen(true)}>
              More Actions
              <span className="divider" />
              <span className="chev"><I.chevD size={15} /></span>
            </button>
            {moreOpen && (
              <Menu
                style={{ top: 'calc(100% + 6px)', right: 0 }}
                onClose={() => setMoreOpen(false)}
                items={[
                  { label: 'Select', icon: 'select', onClick: () => onAction('select-mode') },
                  { label: 'Upload', icon: 'upload', onClick: () => onAction('upload') },
                ]}
              />
            )}
          </div>
        )}
        <button
          className="btn-icon-cal"
          title={view === 'list' ? 'Switch to Booking Calendar' : 'Back to Bookings list'}
          onClick={onSwitchView}
          style={view === 'calendar' ? { background: 'var(--purple-bg)' } : undefined}
        >
          <I.calendar size={18} />
        </button>
      </div>
    </div>
  )
}

// ---- Owner multi-select modal ----------------------------------------------
function OwnerSearchBox({ listKey, list, setList, openList, setOpenList, query, setQuery, directory }) {
  const toggle = (name) =>
    setList(list.includes(name) ? list.filter((x) => x !== name) : [...list, name])
  const options = directory.filter(
    (n) => n.toLowerCase().includes((openList === listKey ? query : '').toLowerCase())
  )
  return (
    <div className="owner-box" style={{ background: '#fff' }}>
      <div className="owner-search">
        <input
          placeholder="Search / Select Owners"
          value={openList === listKey ? query : ''}
          onFocus={() => { if (openList !== listKey) { setOpenList(listKey); setQuery('') } }}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="cx" onClick={() => setOpenList(openList === listKey ? null : listKey)}>
          <I.chevD size={15} />
        </button>
      </div>
      {openList === listKey && (
        <div className="owner-list-pop">
          {options.map((n) => (
            <button key={n} className="owner-opt" onClick={() => toggle(n)}>
              <Checkbox on={list.includes(n)} onChange={() => toggle(n)} />
              {n}
            </button>
          ))}
          {options.length === 0 && (
            <div className="owner-opt" style={{ color: 'var(--muted)' }}>No owners found</div>
          )}
        </div>
      )}
    </div>
  )
}

function OwnerChips({ list, setList }) {
  return (
    <div className="chips">
      {list.map((n) => (
        <span className="chip" key={n}>
          <button className="cx" onClick={() => setList(list.filter((x) => x !== n))}>
            <I.cross size={13} />
          </button>
          {n}
        </span>
      ))}
    </div>
  )
}

export function OwnerModal({ selected, directory, onApply, onClose }) {
  const [adv, setAdv] = useState(false)
  const [primary, setPrimary] = useState(selected.primary || [])
  const [secondary, setSecondary] = useState(selected.secondary || [])
  const [openList, setOpenList] = useState(null) // 'main' | 'primary' | 'secondary'
  const [query, setQuery] = useState('')
  const boxProps = { openList, setOpenList, query, setQuery, directory }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div className="modal-title">Select Booking Owners</div>
          <label className="adv-check">
            <Checkbox on={adv} onChange={setAdv} />
            Advance Search
          </label>
          <button className="modal-x" onClick={onClose}><I.cross size={17} /></button>
        </div>

        {!adv ? (
          <>
            <div className="sel-count">{primary.length} Owner(s) Selected</div>
            <OwnerSearchBox listKey="main" list={primary} setList={setPrimary} {...boxProps} />
            {primary.length > 0 && <OwnerChips list={primary} setList={setPrimary} />}
          </>
        ) : (
          <div className="adv-panels">
            <div className="adv-panel">
              <div className="ap-head">
                <span className="ap-title">Primary Owner(s)</span>
                <span className="ap-count">{primary.length} Owner(s) Selected</span>
              </div>
              <OwnerSearchBox listKey="primary" list={primary} setList={setPrimary} {...boxProps} />
              {primary.length > 0 && <OwnerChips list={primary} setList={setPrimary} />}
            </div>
            <div className="adv-panel">
              <div className="ap-head">
                <span className="ap-title">Secondary Owner(s)</span>
                <span className="ap-count">{secondary.length} Owner(s) Selected</span>
              </div>
              <OwnerSearchBox listKey="secondary" list={secondary} setList={setSecondary} {...boxProps} />
              {secondary.length > 0 && <OwnerChips list={secondary} setList={setSecondary} />}
            </div>
          </div>
        )}

        <div className="modal-foot">
          <button
            className="btn-ghost-ic"
            title="Reset"
            onClick={() => { setPrimary([]); setSecondary([]) }}
          >
            <I.refresh size={16} />
          </button>
          <button
            className="btn-apply"
            onClick={() => { onApply({ primary, secondary: adv ? secondary : [] }); onClose() }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}

// ---- Date range picker -------------------------------------------------------
// A small custom calendar so the Booking/Travel date filters match our UI
// (the native browser picker looked different on every OS/browser).
// Values stay as "YYYY-MM-DD" strings — exactly what the filter logic expects.

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

const pad = (n) => String(n).padStart(2, '0')
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`   // m is 0-based (Jan = 0)
const todayISO = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }
// today shifted by n days, as an ISO string (used by the presets)
const shiftISO = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }
// first day of the month a "YYYY-MM-DD" string falls in (for the calendar view)
const monthStart = (s) => { const [y, m] = s.split('-').map(Number); return new Date(y, m - 1, 1) }

function DateRange({ from, to, onFrom, onTo }) {
  const [open, setOpen] = useState(false)
  const [temp, setTemp] = useState({ from, to })                            // selection while picking
  const [viewDate, setViewDate] = useState(() => (from ? monthStart(from) : new Date())) // which month is shown
  const ref = useClickOutside(() => setOpen(false))                         // click outside → close

  // opening the popover: start from whatever range is already applied
  const openPop = () => {
    setTemp({ from, to })
    setViewDate(from ? monthStart(from) : new Date())
    setOpen(true)
  }

  // click a day: 1st click sets the start, 2nd sets the end;
  // clicking a day before the start just restarts the range.
  const pickDay = (day) => setTemp((t) => {
    if (!t.from || t.to) return { from: day, to: '' } // nothing started, or range done → start over
    if (day < t.from) return { from: day, to: '' }    // earlier than start → make it the new start
    return { from: t.from, to: day }                  // valid end date
  })

  const preset = (f, t) => { setTemp({ from: f, to: t }); setViewDate(monthStart(f)) }
  const thisMonth = () => { const n = new Date(); preset(iso(n.getFullYear(), n.getMonth(), 1), todayISO()) }
  const apply = () => { onFrom(temp.from); onTo(temp.to); setOpen(false) }   // commit to the filters
  const clear = () => { setTemp({ from: '', to: '' }); onFrom(''); onTo(''); setOpen(false) }

  // build the day cells for the shown month (blank cells pad the first week)
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(iso(year, month, d))

  // is a day an endpoint (start/end) or inside the range?
  const dayClass = (day) => {
    if (day === temp.from || day === temp.to) return 'end'
    if (temp.from && temp.to && day > temp.from && day < temp.to) return 'mid'
    return ''
  }

  return (
    <div className="date-range-wrap" ref={ref}>
      <button type="button" className="date-range" onClick={() => (open ? setOpen(false) : openPop())}>
        <span className={'dr-val' + (from ? '' : ' ph')}>{from ? shortDate(from) : 'Start Date'}</span>
        <span className="dr-ic"><I.arrowRight size={14} /></span>
        <span className={'dr-val' + (to ? '' : ' ph')}>{to ? shortDate(to) : 'End Date'}</span>
        <span className="dr-ic dr-cal"><I.calendar size={15} /></span>
      </button>

      {open && (
        <div className="cal-pop">
          <div className="cal-presets">
            <button type="button" onClick={() => preset(todayISO(), todayISO())}>Today</button>
            <button type="button" onClick={() => preset(shiftISO(-6), todayISO())}>Last 7 Days</button>
            <button type="button" onClick={() => preset(shiftISO(-29), todayISO())}>Last 30 Days</button>
            <button type="button" onClick={thisMonth}>This Month</button>
          </div>

          <div className="cal-nav-row">
            <button type="button" className="cal-mnav" onClick={() => setViewDate(new Date(year, month - 1, 1))}><I.chevL size={15} /></button>
            <span className="cal-mtitle">{MONTHS[month]} {year}</span>
            <button type="button" className="cal-mnav" onClick={() => setViewDate(new Date(year, month + 1, 1))}><I.chevR size={15} /></button>
          </div>

          <div className="cal-week">{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>

          <div className="cal-days">
            {cells.map((day, i) =>
              day ? (
                <button
                  type="button"
                  key={day}
                  className={'cal-day ' + dayClass(day) + (day === todayISO() ? ' today' : '')}
                  onClick={() => pickDay(day)}
                >
                  {Number(day.slice(8))}
                </button>
              ) : (
                <span key={'b' + i} className="cal-day empty" />
              )
            )}
          </div>

          <div className="cal-foot">
            <button type="button" className="cal-clear" onClick={clear}>Clear</button>
            <button type="button" className="cal-apply" onClick={apply}>Apply</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ---- Filter card -------------------------------------------------------------
export function FilterCard({ view, filters, setFilters, ownerDirectory = [], onReset }) {
  const [typeOpen, setTypeOpen] = useState(false)
  const [ownerOpen, setOwnerOpen] = useState(false)
  const [idFieldOpen, setIdFieldOpen] = useState(false)

  const ownersLabel = filters.owners.primary.length
    ? `${filters.owners.primary.length} Owner(s) Selected`
    : null

  // functional update so two quick changes (e.g. Apply sets from AND to)
  // both stick — otherwise the second would overwrite the first's stale copy
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }))

  return (
    <div className="filter-card">
      <div className="f-group">
        <span className="f-label">Booking Date</span>
        <DateRange
          from={filters.bookingFrom}
          to={filters.bookingTo}
          onFrom={(v) => set('bookingFrom', v)}
          onTo={(v) => set('bookingTo', v)}
        />
      </div>

      <div className="f-group">
        <span className="f-label">Travel Date</span>
        <DateRange
          from={filters.travelFrom}
          to={filters.travelTo}
          onFrom={(v) => set('travelFrom', v)}
          onTo={(v) => set('travelTo', v)}
        />
      </div>

      <div className="f-group">
        <span className="f-label">Booking Owner</span>
        <button className="f-select" onClick={() => setOwnerOpen(true)}>
          {ownersLabel ? <span className="val">{ownersLabel}</span> : 'Search / Select Owners'}
          <span className="chev"><I.chevD size={15} /></span>
        </button>
      </div>

      <div className="f-group" style={{ position: 'relative' }}>
        <span className="f-label">Booking Type</span>
        <button className="f-select" onClick={() => setTypeOpen(true)}>
          <span className="val">{filters.type}</span>
          <span className="chev"><I.chevD size={15} /></span>
        </button>
        {typeOpen && (
          <ListDropdown
            options={BOOKING_TYPES}
            value={filters.type}
            onSelect={(v) => set('type', v)}
            onClose={() => setTypeOpen(false)}
            style={{ top: 'calc(100% + 6px)', left: 0 }}
          />
        )}
      </div>

      {view === 'list' ? (
        <div className="f-group" style={{ flex: 1, minWidth: 0 }}>
          <span className="f-label">&nbsp;</span>
          <div className="f-search">
            <input
              placeholder="Search by ID / Lead Pax / Amount"
              value={filters.query}
              onChange={(e) => set('query', e.target.value)}
            />
            <span className="s-ic"><I.search size={16} /></span>
          </div>
        </div>
      ) : (
        <div className="f-group" style={{ flex: 1, minWidth: 0 }}>
          <span className="f-label">&nbsp;</span>
          <div className="f-search" style={{ padding: 0 }}>
            <button
              className="f-select"
              style={{ border: 'none', minWidth: 130 }}
              onClick={() => setIdFieldOpen(true)}
            >
              <span className="val">{filters.searchField}</span>
              <span className="chev"><I.chevD size={15} /></span>
            </button>
            <span style={{ width: 1, alignSelf: 'stretch', background: 'var(--line)' }} />
            <input
              style={{ padding: '10px 12px' }}
              placeholder="Type here"
              value={filters.query}
              onChange={(e) => set('query', e.target.value)}
            />
            <span className="s-ic" style={{ paddingRight: 12 }}><I.search size={16} /></span>
            {idFieldOpen && (
              <ListDropdown
                options={['Booking ID', 'Lead Pax', 'Amount']}
                value={filters.searchField}
                onSelect={(v) => set('searchField', v)}
                onClose={() => setIdFieldOpen(false)}
                style={{ top: 'calc(100% + 6px)', left: 0, minWidth: 150 }}
              />
            )}
          </div>
        </div>
      )}

      <button className="btn-reset" title="Reset filters" onClick={onReset}>
        <I.refresh size={16} />
      </button>

      {ownerOpen && (
        <OwnerModal
          selected={filters.owners}
          directory={ownerDirectory}
          onApply={(owners) => set('owners', owners)}
          onClose={() => setOwnerOpen(false)}
        />
      )}
    </div>
  )
}

import { useState } from 'react'
import I from '../Icons.jsx'
import { CALENDAR } from '../constants.js'
import { Menu } from './ui.jsx'

const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00']
const HOUR_H = 64
const START = 9

const statusColor = {
  completed: '#2E9E44',
  ontrip: '#F5A623',
  upcoming: '#0091FF',
  cancelled: '#B4B4B4',
}

export default function CalendarView({ onPillAction }) {
  const [menuFor, setMenuFor] = useState(null)
  const [weekOffset, setWeekOffset] = useState(0)

  const pillMenu = (ev) => [
    { label: 'You Got', icon: 'youGot', onClick: () => onPillAction('you-got', ev) },
    { label: 'You Gave', icon: 'youGave', onClick: () => onPillAction('you-gave', ev) },
    { label: 'Reschedule', icon: 'reschedule', onClick: () => onPillAction('reschedule', ev) },
    { label: 'Change Status', icon: 'changeStatus', onClick: () => onPillAction('change-status', ev) },
    { label: 'Edit', icon: 'edit', tone: 'primary', onClick: () => onPillAction('edit', ev) },
    { label: 'Delete', icon: 'trash', tone: 'danger', onClick: () => onPillAction('delete', ev) },
  ]

  return (
    <>
      <div className="cal-title">Bookings&nbsp;&nbsp;Timeline</div>
      <div className="cal-card">
        <div className="cal-head">
          <button className="cal-nav" onClick={() => setWeekOffset(weekOffset - 1)}>
            <I.chevL size={15} />
          </button>
          <span className="cal-range">{CALENDAR.range}</span>
          <button className="cal-nav" onClick={() => setWeekOffset(weekOffset + 1)}>
            <I.chevR size={15} />
          </button>
          <span className="cal-total">Total <b>{CALENDAR.total}</b></span>
          <div className="cal-filter">
            <button className="btn-filter"><I.filter size={14} /> Filter</button>
          </div>
        </div>

        <div className="legend">
          {CALENDAR.legend.map((l) => (
            <span className="lg-item" key={l.label}>
              <span className="lg-dot" style={{ background: l.color }} />
              {l.label} <b>{l.count}</b>
            </span>
          ))}
        </div>

        <div className="cal-grid">
          <div className="time-gutter">
            {HOURS.map((h) => <div className="tg-slot" key={h}>{h}</div>)}
          </div>
          {CALENDAR.days.map((day) => (
            <div className={'cal-col' + (day.active ? ' active' : '')} key={day.label}>
              <div className="col-head">
                <span className="ch-day">{day.label}</span>
                <span className="ch-pill">OS <b>{day.os}</b></span>
                <span className="ch-pill">Limitless <b>{day.limitless}</b></span>
              </div>
              <div className="col-body">
                {HOURS.map((_, i) => (
                  <div className="grid-line" key={i} style={{ top: i * HOUR_H }} />
                ))}
                {/* current time indicator (13:30) */}
                <div className="now-line" style={{ top: (13.5 - START) * HOUR_H }} />
                {day.events.map((ev, i) => {
                  const key = day.label + i
                  return (
                    <div
                      className={'event-card' + (ev.status === 'cancelled' ? ' dim' : '')}
                      key={key}
                      style={{ top: (ev.hour - START) * HOUR_H + 6 }}
                    >
                      <div className="ev-top">
                        <span className="ev-dot" style={{ background: statusColor[ev.status] }} />
                        <span className="ev-id">{ev.id}</span>
                        <span className="ev-svc">
                          <span className="ic">{(() => { const Ic = I[ev.icon]; return <Ic size={14} /> })()}</span>
                          {ev.service}
                        </span>
                        <button
                          className="ev-kebab"
                          onClick={() => setMenuFor(menuFor === key ? null : key)}
                        >
                          <I.dots size={14} style={{ transform: 'rotate(90deg)' }} />
                          {menuFor === key && (
                            <Menu
                              items={pillMenu(ev)}
                              onClose={() => setMenuFor(null)}
                              style={{ top: 'calc(100% + 4px)', right: 0, minWidth: 176 }}
                            />
                          )}
                        </button>
                      </div>
                      <div className="ev-bottom">
                        <span className="ev-time"><I.clock size={13} /> {ev.time}</span>
                        <span className="ev-tag">{ev.tag}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

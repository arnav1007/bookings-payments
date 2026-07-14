import { useEffect, useRef, useState } from 'react'
import I from '../Icons.jsx'

// Attach the returned ref to a dropdown/popover — clicking anywhere
// OUTSIDE that element calls onClose. That's how every menu closes.
export function useClickOutside(onClose) {
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h) // clean up on unmount
  }, [onClose])
  return ref
}

export const Checkbox = ({ on, onChange, ...p }) => (
  <button
    type="button"
    className={'ck' + (on ? ' on' : '')}
    onClick={(e) => { e.stopPropagation(); onChange && onChange(!on) }}
    aria-checked={on}
    role="checkbox"
    {...p}
  >
    {on && <I.check size={15} strokeWidth={3.5} />}
  </button>
)

export const Switch = ({ on, onChange }) => (
  <button
    type="button"
    className={'switch' + (on ? ' on' : '')}
    onClick={() => onChange(!on)}
    role="switch"
    aria-checked={on}
  />
)

// Generic single-select dropdown list
export function ListDropdown({ options, value, onSelect, onClose, style }) {
  const ref = useClickOutside(onClose)
  return (
    <div className="list-pop" style={style} ref={ref}>
      {options.map((o) => (
        <button
          key={o}
          className={'lp-item' + (o === value ? ' sel' : '')}
          onClick={() => { onSelect(o); onClose() }}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

// Action menu (icon rows)
export function Menu({ items, onClose, style }) {
  const ref = useClickOutside(onClose)
  return (
    <div className="menu" style={style} ref={ref}>
      {items.map((it) => {
        const Ic = I[it.icon]
        return (
          <button
            key={it.label}
            className={'menu-item ' + (it.tone || '')}
            onClick={() => { onClose(); it.onClick && it.onClick() }}
          >
            {Ic && <span className="mi-ic"><Ic size={16} /></span>}
            {it.label}
          </button>
        )
      })}
    </div>
  )
}

export function ConfirmDialog({ text, confirmLabel, tone = 'purple', onCancel, onConfirm }) {
  const btnClass = tone === 'green' ? 'btn-green' : tone === 'red' ? 'btn-red' : 'btn-purple'
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal sm">
        <div className="confirm-text">{text}</div>
        <div className="modal-foot">
          <button className="btn-cancel" onClick={onCancel}>Cancel</button>
          <button className={btnClass} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ msg }) {
  if (!msg) return null
  return <div className="toast">{msg}</div>
}

export function useToast() {
  const [msg, setMsg] = useState('')
  const t = useRef(null)
  const show = (m) => {
    setMsg(m)
    clearTimeout(t.current)
    t.current = setTimeout(() => setMsg(''), 2200)
  }
  return [msg, show]
}

import I from '../Icons.jsx'
import { NAV_ITEMS, CURRENT_USER } from '../constants.js'

export function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={'sidebar' + (collapsed ? ' collapsed' : '')}>
      <div className="side-logo">
        {!collapsed && <span className="logo-word">ciergo</span>}
        {collapsed && <span className="logo-mini">c</span>}
        <button className="side-collapse" onClick={onToggle} title="Collapse menu">
          <I.collapse size={17} />
        </button>
      </div>
      <nav className="side-nav">
        {NAV_ITEMS.map((n) => {
          const Ic = I[n.icon]
          return (
            <button key={n.key} className={'nav-item' + (n.active ? ' active' : '')} title={n.label}>
              <Ic size={17} />
              {!collapsed && <span className="nv-label">{n.label}</span>}
              {!collapsed && n.chevron && (
                <span className="nv-chev"><I.chevR size={14} /></span>
              )}
            </button>
          )
        })}
      </nav>
      <div className="side-foot">
        <button className="nav-item" title="Settings">
          <I.settings size={17} />
          {!collapsed && <span className="nv-label">Settings</span>}
          {!collapsed && <span className="nv-chev"><I.chevR size={14} /></span>}
        </button>
      </div>
    </aside>
  )
}

export function TopBar({ view, onCrumb }) {
  return (
    <header className="topbar">
      <div className="crumbs">
        <a href="#" onClick={(e) => e.preventDefault()}><I.home size={15} /></a>
        <span className="sep">/</span>
        <button onClick={() => onCrumb('list')}>Finance</button>
        <span className="sep">/</span>
        {view === 'calendar' ? (
          <>
            <button onClick={() => onCrumb('list')}>Bookings</button>
            <span className="sep">/</span>
            <span className="current">Booking Calendar</span>
          </>
        ) : (
          <span className="current">Bookings</span>
        )}
      </div>
      <div className="global-search">
        <I.search size={16} />
        <input placeholder="Search or type command..." />
        <span className="gs-kbd">⌘&nbsp;&nbsp;K</span>
      </div>
      <div className="top-right">
        <button className="bell">
          <I.bell size={19} />
          <span className="dot" />
        </button>
        <div className="user-chip">
          <div className="user-ava">{CURRENT_USER.name.split(' ').map((x) => x[0]).join('')}</div>
          <div className="user-meta">
            <div className="un">{CURRENT_USER.name}</div>
            <div className="ur">{CURRENT_USER.role}</div>
          </div>
        </div>
      </div>
    </header>
  )
}

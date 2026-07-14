import { useState } from 'react'
import I from '../Icons.jsx'
import { ListDropdown } from './ui.jsx'

const ROWS_OPTIONS = [6, 10, 20, 50, 100]

// Decides which page numbers to show, e.g. [1, 2, 3, '...', 8].
// Three cases: near the start, near the end, or somewhere in the middle.
function pagesToShow(cur, total) {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i + 1) // few pages → show all
  const out = []
  if (cur <= 3) {
    out.push(1, 2, 3, '...', total)                    // 1 2 3 ... 8
  } else if (cur >= total - 2) {
    out.push(1, '...', total - 2, total - 1, total)    // 1 ... 6 7 8
  } else {
    out.push(1, '...', cur - 1, cur, cur + 1, '...', total) // 1 ... 4 5 6 ... 8
  }
  return out
}

export default function Pagination({ page, setPage, rowsPerPage, setRowsPerPage, total }) {
  const [rppOpen, setRppOpen] = useState(false)
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage))
  const from = total === 0 ? 0 : (page - 1) * rowsPerPage + 1
  const to = Math.min(page * rowsPerPage, total)

  return (
    <div className="pagination">
      <div className="rpp">
        Rows per page:
        <div style={{ position: 'relative' }}>
          <button className="rpp-select" onClick={() => setRppOpen(true)}>
            {rowsPerPage} <I.chevD size={13} />
          </button>
          {rppOpen && (
            <ListDropdown
              options={ROWS_OPTIONS}
              value={rowsPerPage}
              onSelect={(v) => { setRowsPerPage(v); setPage(1) }}
              onClose={() => setRppOpen(false)}
              style={{ bottom: 'calc(100% + 6px)', left: 0, minWidth: 70 }}
            />
          )}
        </div>
      </div>
      <div className="pg-info">
        Showing {from}-{to} of {total} Bookings
      </div>
      <div className="pagers">
        <button className="pg-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>
          <I.chevL size={14} />
        </button>
        {pagesToShow(page, totalPages).map((p, i) =>
          p === '...' ? (
            <span key={'d' + i} className="pg-dots">...</span>
          ) : (
            <button
              key={p}
              className={'pg-btn' + (p === page ? ' cur' : '')}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          )
        )}
        <button className="pg-btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
          <I.chevR size={14} />
        </button>
      </div>
    </div>
  )
}

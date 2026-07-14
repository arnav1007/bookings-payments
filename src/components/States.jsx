import I from '../Icons.jsx'

export const Loader = ({ label = 'Loading bookings…' }) => (
  <div className="state-box">
    <span className="spinner" />
    <p>{label}</p>
  </div>
)

export const ErrorState = ({ message, onRetry }) => (
  <div className="state-box error">
    <p><b>Couldn't load data.</b></p>
    <p className="state-sub">{message}</p>
    {onRetry && (
      <button className="btn-apply" onClick={onRetry}>
        <I.refresh size={14} style={{ marginRight: 8, verticalAlign: '-2px' }} />
        Retry
      </button>
    )}
  </div>
)

export const EmptyState = ({ message = 'No bookings found' }) => (
  <div className="state-box">
    <p className="state-sub">{message}</p>
  </div>
)

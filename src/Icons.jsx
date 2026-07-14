// Lightweight inline SVG icon set (stroke follows currentColor)
const S = ({ children, size = 16, viewBox = '0 0 24 24', ...p }) => (
  <svg
    width={size}
    height={size}
    viewBox={viewBox}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    {children}
  </svg>
)

export const I = {
  dashboard: (p) => <S {...p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></S>,
  sales: (p) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 14l3-3 2.5 2.5L17 9"/></S>,
  operations: (p) => <S {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h0a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55h0a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v0a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></S>,
  bookings: (p) => <S {...p}><path d="M6 2h12a1 1 0 0 1 1 1v18l-3-2-3 2-3-2-3 2-3-2V3a1 1 0 0 1 1-1z"/><path d="M8 7h8M8 11h8"/></S>,
  approvals: (p) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 12l2 2 4-4"/></S>,
  content: (p) => <S {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></S>,
  finance: (p) => <S {...p}><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/></S>,
  directory: (p) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><path d="M8 17c.5-2 2-3 4-3s3.5 1 4 3"/></S>,
  reports: (p) => <S {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 16v-3M12 16v-6M15 16v-2"/></S>,
  settings: (p) => <S {...p}><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></S>,
  collapse: (p) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></S>,
  home: (p) => <S {...p}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></S>,
  search: (p) => <S {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></S>,
  bell: (p) => <S {...p}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></S>,
  calc: (p) => <S {...p}><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></S>,
  arrowOut: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M9 15l6-6M10 9h5v5"/></S>,
  arrowIn: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M14 15H9v-5"/></S>,
  calendar: (p) => <S {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></S>,
  chevD: (p) => <S {...p}><path d="m6 9 6 6 6-6"/></S>,
  chevR: (p) => <S {...p}><path d="m9 6 6 6-6 6"/></S>,
  chevL: (p) => <S {...p}><path d="m15 6-6 6 6 6"/></S>,
  arrowRight: (p) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6"/></S>,
  filter: (p) => <S {...p}><path d="M4 5h16l-6 7v5l-4 2v-7z"/></S>,
  swap: (p) => <S {...p}><path d="M7 4v12M7 4 4 7M7 4l3 3M17 20V8M17 20l3-3M17 20l-3-3"/></S>,
  sort: (p) => <S {...p}><path d="M8 4v14M8 4 5 7M8 4l3 3M16 20V6M16 20l3-3M16 20l-3-3"/></S>,
  voucher: (p) => <S {...p}><path d="M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v15l-2.5-1.5L15 20l-3-1.8L9 20l-2.5-1.5L4 20z"/><path d="M8 8h8M8 12h5"/></S>,
  tasks: (p) => <S {...p}><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3"/></S>,
  rupee: (p) => <S {...p}><path d="M7 4h10M7 8h10M7 4c4 0 6 1.3 6 4s-2 4-6 4l7 8"/></S>,
  dots: (p) => <S {...p}><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></S>,
  check: (p) => <S {...p}><path d="m5 13 4 4L19 7"/></S>,
  cross: (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18"/></S>,
  plus: (p) => <S {...p}><path d="M12 5v14M5 12h14"/></S>,
  refresh: (p) => <S {...p}><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></S>,
  edit: (p) => <S {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></S>,
  trash: (p) => <S {...p}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></S>,
  link: (p) => <S {...p}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></S>,
  copy: (p) => <S {...p}><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></S>,
  download: (p) => <S {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></S>,
  merge: (p) => <S {...p}><path d="M12 3v9M12 12l-5 8M12 12l5 8M8 7l4-4 4 4"/></S>,
  select: (p) => <S {...p}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></S>,
  upload: (p) => <S {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 8l5-5 5 5M12 3v12"/></S>,
  restore: (p) => <S {...p}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></S>,
  sendApproval: (p) => <S {...p}><path d="M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7z"/></S>,
  clock: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></S>,
  reschedule: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M3 12h2"/></S>,
  changeStatus: (p) => <S {...p}><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></S>,
  flight: (p) => <S {...p} strokeWidth="1.5"><path d="M2 16l20-6-9 5-2 6-2-4-7-1z" fill="currentColor" stroke="none"/><path d="M2 21h20" strokeWidth="1.3"/></S>,
  hotel: (p) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/></S>,
  bus: (p) => <S {...p}><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M8 21l1-4M16 21l-1-4"/><circle cx="8.5" cy="14" r=".6" fill="currentColor"/><circle cx="15.5" cy="14" r=".6" fill="currentColor"/></S>,
  globe: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></S>,
  ticket: (p) => <S {...p}><path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a2.5 2.5 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2.5 2.5 0 0 0 0-6z"/></S>,
  activity: (p) => <S {...p}><circle cx="13" cy="4.5" r="1.7"/><path d="M6 21l3.5-9L7 10l3-4 3 2 3 1"/><path d="M11 13l2 3 1 5"/></S>,
  visa: (p) => <S {...p}><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5.5 16c.5-1.4 1.4-2 2.5-2s2 .6 2.5 2M14 9h5M14 13h5"/></S>,
  shield: (p) => <S {...p}><path d="M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7z"/><path d="M9.5 12l2 2 3.5-3.5"/></S>,
  grid: (p) => <S {...p}><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></S>,
  youGot: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M14 15H9v-5"/></S>,
  youGave: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M9 15l6-6M10 9h5v5"/></S>,
  eye: (p) => <S {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></S>,
}

export default I

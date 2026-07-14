// Static UI configuration only — all business data comes from the API.

export const CURRENT_USER = {
  name: 'Yash Manocha',
  role: 'Sales Lead',
  isAdmin: true,
}

export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'sales', label: 'Sales', icon: 'sales', chevron: true },
  { key: 'operations', label: 'Operations', icon: 'operations' },
  { key: 'bookings', label: 'Bookings', icon: 'bookings' },
  { key: 'approvals', label: 'Approvals', icon: 'approvals', chevron: true },
  { key: 'content', label: 'Content', icon: 'content' },
  { key: 'finance', label: 'Finance', icon: 'finance', chevron: true, active: true },
  { key: 'directory', label: 'Directory', icon: 'directory', chevron: true },
  { key: 'reports', label: 'Reports', icon: 'reports' },
]

// R1 naming kept on purpose (Ciergo's call) — the mapper translates
// the API's "On Ground" into "One Stop" so filtering still works.
export const BOOKING_TYPES = ['All Bookings', 'One Stop', 'Limitless']

export const PAYMENT_MODES = ['Cash', 'Bank Transfer', 'UPI', 'Cheque', 'Card']
export const CURRENCIES = ['INR', 'USD', 'EUR', 'AED', 'GBP']

// Service filter popover (visual grouping per Figma; `matches` = API service values)
export const SERVICE_FILTER_GROUPS = [
  {
    group: 'OTHER SERVICES',
    items: [
      { key: 'flights', label: 'Flight', icon: 'flight', matches: ['Flights'] },
      { key: 'accommodation', label: 'Accommodation', icon: 'hotel', matches: ['Accommodation'] },
      { key: 'transport-land', label: 'Transportation (Land)', icon: 'bus', matches: ['Transportation'] },
      { key: 'ticket', label: 'Ticket (Attraction)', icon: 'ticket', matches: ['Attraction Tickets'] },
      { key: 'visa', label: 'Visa', icon: 'visa', matches: ['Visa'] },
      { key: 'insurance', label: 'Travel Insurance', icon: 'shield', matches: ['Travel Insurance'] },
      { key: 'others', label: 'Others', icon: 'grid', matches: ['Others'] },
    ],
  },
  { group: 'LIMITLESS', key: 'limitless', matches: ['Tours'] },
]

export const CALENDAR = {
  range: "05 Mar '25 - 14 Mar '25",
  total: 18,
  legend: [
    { label: 'Completed', count: 14, color: '#2E9E44' },
    { label: 'On Trip', count: 3, color: '#F5A623' },
    { label: 'Upcoming', count: 0, color: '#0091FF' },
    { label: 'Cancelled', count: 1, color: '#B4B4B4' },
  ],
  days: [
    { label: 'Wed, 05 Mar', os: 2, limitless: 0, events: [
      { id: 'BK-00001', service: 'Flight', icon: 'flight', time: '09:00', tag: 'DEL → DXB', status: 'completed', hour: 9 },
      { id: 'BK-00004', service: 'Hotel', icon: 'hotel', time: '12:00', tag: '4 Star', status: 'cancelled', hour: 11.5 },
    ]},
    { label: 'Thu, 06 Mar', os: 1, limitless: 1, active: true, events: [
      { id: 'BK-00003', service: 'UAE', icon: 'globe', time: '11:00', tag: 'Explore UAE', status: 'ontrip', hour: 10.5 },
    ]},
    { label: 'Fri, 07 Mar', os: 2, limitless: 0, events: [
      { id: 'BK-00001', service: 'Flight', icon: 'flight', time: '09:00', tag: 'DEL → DXB', status: 'completed', hour: 9 },
      { id: 'BK-00006', service: 'Transport', icon: 'bus', time: '12:30', tag: 'Hotel Transfer', status: 'completed', hour: 12.5 },
    ]},
    { label: 'Sat, 08 Mar', os: 2, limitless: 0, events: [
      { id: 'BK-00001', service: 'Flight', icon: 'flight', time: '10:00', tag: 'DEL → DXB', status: 'completed', hour: 10 },
      { id: 'BK-00006', service: 'Transport', icon: 'bus', time: '14:30', tag: 'Hotel Transfer', status: 'completed', hour: 14.3 },
    ]},
    { label: 'Sun, 09 Mar', os: 1, limitless: 0, events: [
      { id: 'BK-00005', service: 'Flight', icon: 'flight', time: '11:00', tag: 'DEL → BOM', status: 'completed', hour: 10.5 },
    ]},
  ],
}

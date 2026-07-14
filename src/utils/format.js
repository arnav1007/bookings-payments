// Small display helpers used all over the app.

// 85000 → "₹ 85,000" (Indian comma style)
export const inr = (n) => '₹ ' + (Number(n) || 0).toLocaleString('en-IN')

// "2025-06-15" → "15 Jun '25" (how dates look in the table)
export const shortDate = (iso) => {
  if (!iso) return '--'
  const d = new Date(iso + 'T00:00:00')
  return `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en', { month: 'short' })} '${String(d.getFullYear()).slice(2)}`
}

// today's date as "YYYY-MM-DD" (what date inputs and the API expect)
export const today = () => new Date().toISOString().slice(0, 10)

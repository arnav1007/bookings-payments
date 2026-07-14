// Makes payment IDs like "PI-8T2Z5" (customer) or "PO-K4M92" (vendor).
// Rule from the brief: 5 characters, at least 2 letters and at least 2 numbers.

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ' // skipped I, L, O (look like 1 and 0)
const DIGITS = '23456789'                 // skipped 0 and 1 for the same reason

// pick one random character from a string
const pick = (chars) => chars[Math.floor(Math.random() * chars.length)]

export function generatePaymentId(party) {
  // guarantee the rule: 2 letters + 2 digits + 1 of anything
  const chars = [
    pick(LETTERS),
    pick(LETTERS),
    pick(DIGITS),
    pick(DIGITS),
    pick(LETTERS + DIGITS),
  ]

  // shuffle so the letters/digits aren't always in the same positions
  chars.sort(() => Math.random() - 0.5)

  const prefix = party === 'vendor' ? 'PO' : 'PI'
  return prefix + '-' + chars.join('')
}

/**
 * Format a numeric amount as Rwandan Francs.
 * RWF has no decimal places in practice.
 * e.g. formatRWF(18) → "RWF 18,000"  (using a ~1000 RWF/USD rate)
 *
 * The backend stores prices in USD-equivalent units.
 * We display them as RWF using a fixed conversion rate.
 */
const RWF_RATE = 1000 // 1 USD ≈ 1,000 RWF

export function formatRWF(amount: number | string): string {
  const num = Math.round(Number(amount) * RWF_RATE)
  return `RWF ${num.toLocaleString('en-RW')}`
}

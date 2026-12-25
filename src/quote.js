const numberFormat = new Intl.NumberFormat('ko-KR')

export const formatNumber = (value) => numberFormat.format(value)
export const formatWon = (value) => `${formatNumber(value)}원`

export const lineAmount = (item) => (item.quantity ?? 0) * (item.unitPrice ?? 0)

export function calculateTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + lineAmount(item), 0)
  // 부가세 10%, 원 단위 미만은 절사
  const vat = Math.floor(subtotal / 10)
  return { subtotal, vat, total: subtotal + vat }
}

// toISOString()은 UTC 기준이라 한국에서 오전에 하루 전 날짜가 나오므로 로컬 날짜를 쓴다.
export function dateAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

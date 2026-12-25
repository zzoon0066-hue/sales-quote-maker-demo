const STORAGE_KEY = 'sales-quote-maker:draft'

const toText = (value) => (typeof value === 'string' ? value : '')
const toNumber = (value) =>
  Number.isSafeInteger(value) && value >= 0 ? value : null

// 저장소나 공유 링크에서 읽은 값을 견적 데이터로 정리한다. 형식이 다르면 null.
export function parseQuote(data) {
  if (!data?.info || !Array.isArray(data.items)) return null
  return {
    info: {
      customer: toText(data.info.customer),
      manager: toText(data.info.manager),
      quoteDate: toText(data.info.quoteDate),
      validUntil: toText(data.info.validUntil),
    },
    items: data.items.map((item) => ({
      id: crypto.randomUUID(),
      name: toText(item?.name),
      quantity: toNumber(item?.quantity),
      unitPrice: toNumber(item?.unitPrice),
    })),
  }
}

export const serializeQuote = (info, items) =>
  JSON.stringify({
    info,
    items: items.map(({ name, quantity, unitPrice }) => ({
      name,
      quantity,
      unitPrice,
    })),
  })

// 저장된 내용이 없거나 손상됐으면 null을 반환해 새 견적서로 시작하게 한다.
export function loadDraft() {
  try {
    return parseQuote(JSON.parse(localStorage.getItem(STORAGE_KEY)))
  } catch {
    return null
  }
}

export function saveDraft(info, items) {
  try {
    localStorage.setItem(STORAGE_KEY, serializeQuote(info, items))
  } catch {
    // 저장소를 쓸 수 없는 환경에서도 견적서 작성은 계속할 수 있어야 한다.
  }
}

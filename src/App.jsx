import { useEffect, useState } from 'react'
import NumberInput from './NumberInput.jsx'
import QuoteSummary from './QuoteSummary.jsx'
import { calculateTotals, dateAfter, formatWon, lineAmount } from './quote.js'
import { createShareUrl } from './share.js'
import { loadDraft, saveDraft } from './storage.js'

const createItem = (autoFocus = false) => ({
  id: crypto.randomUUID(),
  name: '',
  quantity: 1,
  unitPrice: null,
  autoFocus,
})

export default function App() {
  const [draft] = useState(loadDraft)
  const [info, setInfo] = useState(
    () =>
      draft?.info ?? {
        customer: '',
        manager: '',
        quoteDate: dateAfter(0),
        validUntil: dateAfter(30),
      },
  )
  const [items, setItems] = useState(() => draft?.items ?? [createItem()])

  useEffect(() => saveDraft(info, items), [info, items])

  const totals = calculateTotals(items)
  const invalidPeriod =
    info.quoteDate && info.validUntil && info.validUntil < info.quoteDate

  const changeInfo = (event) => {
    const { name, value } = event.target
    setInfo((current) => ({ ...current, [name]: value }))
  }

  const updateItem = (id, changes) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    )

  const addItem = () => setItems((current) => [...current, createItem(true)])

  const removeItem = (id) =>
    setItems((current) => current.filter((item) => item.id !== id))

  const openShareView = () =>
    window.open(createShareUrl(info, items), '_blank', 'noopener')

  return (
    <div className="page">
      <div className="toolbar">
        <span>견적서 생성기</span>
        <div className="actions">
          <button type="button" className="secondary" onClick={openShareView}>
            공유 링크 만들기
          </button>
          <button type="button" className="primary" onClick={() => window.print()}>
            인쇄 / PDF 저장
          </button>
        </div>
      </div>

      <main className="sheet">
        <header className="sheet-header">
          <h1>견적서</h1>
          <p>아래와 같이 견적을 제출합니다.</p>
        </header>

        <section className="info" aria-label="견적 정보">
          <label>
            <span>고객사명</span>
            <input
              name="customer"
              value={info.customer}
              onChange={changeInfo}
              placeholder="예: 주식회사 한빛"
            />
          </label>
          <label>
            <span>견적일</span>
            <input
              type="date"
              name="quoteDate"
              value={info.quoteDate}
              onChange={changeInfo}
            />
          </label>
          <label>
            <span>담당자명</span>
            <input
              name="manager"
              value={info.manager}
              onChange={changeInfo}
              placeholder="예: 김민수 과장"
            />
          </label>
          <label>
            <span>유효기간</span>
            <input
              type="date"
              name="validUntil"
              value={info.validUntil}
              min={info.quoteDate}
              onChange={changeInfo}
              aria-invalid={Boolean(invalidPeriod)}
              aria-describedby={invalidPeriod ? 'period-error' : undefined}
            />
          </label>
        </section>
        {invalidPeriod && (
          <p className="error" id="period-error" role="alert">
            유효기간은 견적일과 같거나 이후 날짜여야 합니다.
          </p>
        )}

        <div className="grand-total">
          <span>총 견적금액 (부가세 포함)</span>
          <strong>{formatWon(totals.total)}</strong>
        </div>

        <section aria-label="견적 품목">
          <table>
            <thead>
              <tr>
                <th className="col-no">No.</th>
                <th>품목</th>
                <th className="col-quantity number">수량</th>
                <th className="col-price number">단가(원)</th>
                <th className="col-amount number">금액</th>
                <th className="col-action">
                  <span className="visually-hidden">삭제</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="col-no">{index + 1}</td>
                  <td data-label="품목" className="cell-name">
                    <textarea
                      autoFocus={item.autoFocus}
                      rows={1}
                      aria-label={`${index + 1}번 품목명`}
                      value={item.name}
                      onChange={(event) =>
                        updateItem(item.id, { name: event.target.value })
                      }
                      placeholder="품목명을 입력하세요"
                    />
                  </td>
                  <td data-label="수량">
                    <NumberInput
                      className="number"
                      aria-label={`${index + 1}번 수량`}
                      maxDigits={5}
                      value={item.quantity}
                      onChange={(quantity) => updateItem(item.id, { quantity })}
                      placeholder="0"
                    />
                  </td>
                  <td data-label="단가(원)">
                    <NumberInput
                      className="number"
                      aria-label={`${index + 1}번 단가`}
                      maxDigits={10}
                      value={item.unitPrice}
                      onChange={(unitPrice) => updateItem(item.id, { unitPrice })}
                      placeholder="0"
                    />
                  </td>
                  <td data-label="금액" className="number amount">
                    {formatWon(lineAmount(item))}
                  </td>
                  <td className="col-action">
                    <button
                      type="button"
                      className="remove"
                      aria-label={`${index + 1}번 품목 삭제`}
                      onClick={() => removeItem(item.id)}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr className="empty">
                  <td colSpan={6}>품목이 없습니다. 아래에서 품목을 추가하세요.</td>
                </tr>
              )}
            </tbody>
          </table>
          <button type="button" className="add" onClick={addItem}>
            + 품목 추가
          </button>
        </section>

        <QuoteSummary {...totals} />
      </main>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import QuoteSummary from './QuoteSummary.jsx'
import { calculateTotals, formatNumber, formatWon, lineAmount } from './quote.js'
import { readSharedQuote } from './share.js'

const orDash = (text) => text.trim() || '-'

export default function ShareView() {
  const [hash, setHash] = useState(window.location.hash)
  const [copyMessage, setCopyMessage] = useState('')
  const quote = useMemo(() => readSharedQuote(hash), [hash])

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash)
      setCopyMessage('')
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  if (!quote) {
    return (
      <div className="page">
        <main className="sheet share-error">
          <h1>견적서를 열 수 없습니다</h1>
          <p>
            링크에 견적 내용이 없거나 일부가 잘렸습니다. 작성 화면에서 공유 링크를
            다시 만들어 주세요.
          </p>
          <a href="/">작성 화면으로 이동</a>
        </main>
      </div>
    )
  }

  const { info, items } = quote
  const totals = calculateTotals(items)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyMessage('링크를 복사했습니다.')
    } catch {
      setCopyMessage('복사하지 못했습니다. 주소창의 주소를 복사해 주세요.')
    }
  }

  return (
    <div className="page">
      <div className="toolbar">
        <span>견적서 보기</span>
        <div className="actions">
          <span role="status">{copyMessage}</span>
          <button type="button" className="secondary" onClick={copyLink}>
            링크 복사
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

        <dl className="info info-view">
          <div>
            <dt>고객사명</dt>
            <dd>{orDash(info.customer)}</dd>
          </div>
          <div>
            <dt>견적일</dt>
            <dd>{orDash(info.quoteDate)}</dd>
          </div>
          <div>
            <dt>담당자명</dt>
            <dd>{orDash(info.manager)}</dd>
          </div>
          <div>
            <dt>유효기간</dt>
            <dd>{orDash(info.validUntil)}</dd>
          </div>
        </dl>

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
                <th className="col-price number">단가</th>
                <th className="col-amount number">금액</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="col-no">{index + 1}</td>
                  <td data-label="품목" className="cell-name name-view">
                    {orDash(item.name)}
                  </td>
                  <td data-label="수량" className="number">
                    {formatNumber(item.quantity ?? 0)}
                  </td>
                  <td data-label="단가" className="number">
                    {formatWon(item.unitPrice ?? 0)}
                  </td>
                  <td data-label="금액" className="number amount">
                    {formatWon(lineAmount(item))}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr className="empty">
                  <td colSpan={5}>등록된 품목이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <QuoteSummary {...totals} />
      </main>
    </div>
  )
}

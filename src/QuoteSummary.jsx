import { formatWon } from './quote.js'

export default function QuoteSummary({ subtotal, vat, total }) {
  return (
    <>
      <dl className="totals">
        <div>
          <dt>소계</dt>
          <dd>{formatWon(subtotal)}</dd>
        </div>
        <div>
          <dt>부가세 (10%)</dt>
          <dd>{formatWon(vat)}</dd>
        </div>
        <div className="final">
          <dt>총합계</dt>
          <dd>{formatWon(total)}</dd>
        </div>
      </dl>

      <p className="notice">
        본 견적은 샘플이며 실제 계약 조건은 별도 협의가 필요합니다.
      </p>
    </>
  )
}

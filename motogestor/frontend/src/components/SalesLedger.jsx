import { dateParts, money, paymentLabels } from '../utils/format'

export default function SalesLedger({ sales }) {
  return (
    <ul className="ledger">
      {sales.map(sale => {
        const { day, month, year, iso } = dateParts(sale.saleDate)
        return (
          <li className="ledger-row" key={sale._id}>
            <time className="ledger-date" dateTime={iso}>
              <strong>{day}</strong>
              <span>{month} {year}</span>
            </time>
            <div className="ledger-what">
              <strong>{sale.motorcycleName}</strong>
              <span className={`pay pay-${sale.paymentMethod}`}>
                {paymentLabels[sale.paymentMethod] || sale.paymentMethod}
              </span>
            </div>
            <span className="ledger-value">{money(sale.salePrice)}</span>
          </li>
        )
      })}
    </ul>
  )
}

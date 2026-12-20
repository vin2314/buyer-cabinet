import type { Invoice, OrderState } from '../types/order'
import { formatMoney, plural, shippingRange } from '../utils/format'
import { DownloadIcon, ExternalIcon, FileIcon } from './Icons'

interface Props {
  state: OrderState
  invoice: Invoice
  pdfHref: string
  onReportPayment: () => void
}

export function OrderSummary({ state, invoice, pdfHref, onReportPayment }: Props) {
  const total = state.items.length
  const hasPending = state.pendingItems.length > 0
  const complete = state.matchedCount === total
  const etas = shippingRange(
    state.items.filter((i) => i.status === 'matched' && i.shippingEta).map((i) => i.shippingEta!),
  )

  let amountLabel = 'Сумма к оплате'
  if (state.payment === 'paid') amountLabel = 'Оплачено'
  else if (hasPending) amountLabel = 'Предварительная сумма'

  const invoiceTitle = state.stage === 'partial' ? 'Предварительный счёт' : 'Счёт'

  return (
    <section className="card card--summary summary">
      <div className="card__head">
        <h2 className="card__title">Итог</h2>
      </div>
      <div className="card__body">
        <div className="summary__count">
          <span>
            Подобрано {state.matchedCount} из {total} {plural(total, ['позиции', 'позиций', 'позиций'])}
          </span>
          <span className="num">{Math.round((state.matchedCount / total) * 100)}%</span>
        </div>
        <div className="meter" aria-hidden="true">
          <div
            className={'meter__bar' + (complete ? ' meter__bar--full' : '')}
            style={{ width: (state.matchedCount / total) * 100 + '%' }}
          />
        </div>

        <p className="summary__label">{amountLabel}</p>
        {state.matchedCount > 0 ? (
          <p className="summary__amount">{formatMoney(state.totalKopecks)}</p>
        ) : (
          <p className="summary__amount summary__amount--empty">—</p>
        )}

        {state.matchedCount === 0 && (
          <p className="summary__hint">Сумма появится, когда менеджер подберёт первые позиции.</p>
        )}

        {state.matchedCount > 0 && hasPending && (
          <p className="summary__note">
            Предварительная сумма по {state.matchedCount} подобранным{' '}
            {plural(state.matchedCount, ['позиции', 'позициям', 'позициям'])}.{' '}
            {state.pendingItems.length === 1 ? (
              <>
                Позиция №{state.pendingItems[0].id} ({state.pendingItems[0].clientName}, {state.pendingItems[0].quantity}{' '}
                {state.pendingItems[0].unit}) пока не включена в расчёт — после подбора сумма и счёт обновятся.
              </>
            ) : (
              <>
                Ещё {state.pendingItems.length} {plural(state.pendingItems.length, ['позиция', 'позиции', 'позиций'])} пока не
                включены в расчёт — после подбора сумма обновится.
              </>
            )}
          </p>
        )}

        {etas && (
          <dl className="summary__rows">
            <dt>Срок отгрузки</dt>
            <dd>{etas}</dd>
          </dl>
        )}

        <div className="invoice">
          <div className="invoice__file">
            <FileIcon width={20} height={20} />
            <div>
              <div className="invoice__name">
                {invoiceTitle} {invoice.number}
              </div>
              <div className="invoice__meta">
                {state.invoiceAvailable ? 'PDF, ' + invoice.filename : 'Счёт появится после подбора позиций'}
              </div>
            </div>
          </div>

          {state.invoiceAvailable ? (
            <div className="invoice__actions">
              <a className="btn btn--primary btn--block" href={pdfHref} download={invoice.filename}>
                <DownloadIcon /> Скачать счёт PDF
              </a>
              {state.payment === 'unpaid' && (
                <button type="button" className="btn btn--secondary btn--block" onClick={onReportPayment}>
                  Сообщить об оплате
                </button>
              )}
              <a className="invoice__open" href={pdfHref} target="_blank" rel="noopener">
                Открыть PDF <ExternalIcon width={14} height={14} />
              </a>
            </div>
          ) : (
            <div className="invoice__actions">
              <button type="button" className="btn btn--primary btn--block" disabled title="Счёт появится после подбора позиций">
                <DownloadIcon /> Скачать счёт PDF
              </button>
            </div>
          )}

          {state.payment === 'checking' && (
            <p className="invoice__status-note" role="status">
              Уведомление об оплате передано — бухгалтерия проверит поступление в течение рабочего дня.
            </p>
          )}
          {state.invoiceAvailable && (state.stage === 'ready' || state.stage === 'shipping') && (
            <p className="fineprint">В демо-режиме открывается тот же учебный PDF на 9 позиций.</p>
          )}
          <p className="fineprint">Учебный счёт, не предназначен для реальной оплаты.</p>
        </div>
      </div>
    </section>
  )
}

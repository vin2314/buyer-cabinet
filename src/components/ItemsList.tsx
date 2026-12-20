import { useState } from 'react'
import type { Stage, ViewItem } from '../types/order'
import { formatEta, formatMoney } from '../utils/format'
import { ClockIcon, ReplyIcon } from './Icons'

type Filter = 'all' | 'matched' | 'pending'

interface Props {
  items: ViewItem[]
  stage: Stage
}

export function ItemsList({ items, stage }: Props) {
  const [filter, setFilter] = useState<Filter>('all')

  const matchedCount = items.filter((i) => i.status === 'matched').length
  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: items.length },
    { id: 'matched', label: 'Подобраны', count: matchedCount },
    { id: 'pending', label: 'На подборе', count: items.length - matchedCount },
  ]
  const visible = filter === 'all' ? items : items.filter((i) => i.status === filter)
  const pendingText =
    stage === 'received' ? 'Позиция в очереди на подбор' : 'Менеджер подбирает подходящий вариант у поставщиков'

  return (
    <section className="card card--items">
      <div className="card__head card__head--wrap">
        <h2 className="card__title">Позиции заявки</h2>
        <div className="tabs" role="tablist" aria-label="Фильтр позиций">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label} <span className="tab__count">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="items-empty">
          {filter === 'pending' ? 'Все позиции подобраны.' : 'Подобранных позиций пока нет.'}
        </p>
      ) : (
        <table className="items">
          <thead>
            <tr>
              <th className="col-num">№</th>
              <th>Позиция в заявке и предложение поставщика</th>
              <th className="col-qty">Кол-во</th>
              <th className="col-price">Цена</th>
              <th className="col-sum">Сумма</th>
              <th className="col-eta">Срок отгрузки</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const pending = item.status === 'pending'
              return (
                <tr key={item.id} className={pending ? 'items__row--pending' : undefined}>
                  <td className="col-num num">{item.id}</td>
                  <td className="col-pos">
                    <div className="pos">
                      <div>
                        <span className="pos__label">
                          <span className="pos__index">№{item.id} · </span>Ваш запрос
                        </span>
                        <span className="pos__request">{item.clientName}</span>
                      </div>

                      {pending ? (
                        <div className="pos__pending">
                          <span className={'badge ' + (stage === 'received' ? 'badge--neutral' : 'badge--warn')}>
                            {stage === 'received' ? 'В очереди' : 'Ожидает подбора'}
                          </span>
                          <span className="pos__pending-text">
                            <ClockIcon /> {pendingText}
                          </span>
                        </div>
                      ) : (
                        <div className="pos__offer">
                          <ReplyIcon className="pos__arrow" />
                          <div>
                            <span className="pos__label">Предложение поставщика</span>
                            <span className="pos__supplier">{item.supplierName}</span>
                            {item.supplierSku && <span className="sku">Арт. {item.supplierSku}</span>}
                            {item.isDemoOffer && (
                              <span className="demo-tag" title="Условное предложение для демонстрации, в order.json его нет">
                                демо
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="col-qty num" data-label="Кол-во">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="col-price num" data-label="Цена">
                    {item.unitPriceKopecks !== null ? formatMoney(item.unitPriceKopecks) : <span className="muted">Уточняется</span>}
                  </td>
                  <td className="col-sum num" data-label="Сумма">
                    {item.lineTotalKopecks !== null ? formatMoney(item.lineTotalKopecks) : <span className="muted">Уточняется</span>}
                  </td>
                  <td className="col-eta" data-label="Срок отгрузки">
                    {item.shippingEta ? formatEta(item.shippingEta) : <span className="muted">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}

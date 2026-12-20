import { PAYMENT_LABELS, PAYMENT_STATES, STAGES, isPaymentAllowed, paymentLockReason } from '../data/demoStates'
import type { PaymentState, Stage } from '../types/order'

interface Props {
  stage: Stage
  payment: PaymentState
  isInitial: boolean
  onStageChange: (stage: Stage) => void
  onPaymentChange: (payment: PaymentState) => void
  onReset: () => void
}

export function DemoBar({ stage, payment, isInitial, onStageChange, onPaymentChange, onReset }: Props) {
  return (
    <section className="demo-bar" aria-label="Демо-режим">
      <div className="container demo-bar__inner">
        <span className="demo-bar__title">Демо-режим</span>

        <div className="demo-bar__group">
          <span className="demo-bar__label">Обработка</span>
          <div className="segmented">
            {STAGES.map((s, index) => (
              <button
                key={s.id}
                type="button"
                className="segmented__btn"
                aria-pressed={s.id === stage}
                title={s.title}
                onClick={() => onStageChange(s.id)}
              >
                {index + 1}. {s.short}
              </button>
            ))}
          </div>
        </div>

        <div className="demo-bar__group">
          <span className="demo-bar__label">Оплата</span>
          <div className="segmented">
            {PAYMENT_STATES.map((p) => {
              const allowed = isPaymentAllowed(stage, p)
              return (
                <button
                  key={p}
                  type="button"
                  className="segmented__btn"
                  aria-pressed={p === payment}
                  disabled={!allowed}
                  title={allowed ? undefined : paymentLockReason(stage, p)}
                  onClick={() => onPaymentChange(p)}
                >
                  {PAYMENT_LABELS[p]}
                </button>
              )
            })}
          </div>
        </div>

        {!isInitial && (
          <button type="button" className="link-btn demo-bar__reset" onClick={onReset}>
            Сбросить
          </button>
        )}
      </div>
    </section>
  )
}

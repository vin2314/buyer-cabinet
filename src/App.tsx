import { useEffect, useMemo, useState } from 'react'
import orderJson from './data/order.json'
import { buildOrderState, defaultPayment, initialState, isPaymentAllowed, isPaymentState, isStage } from './data/demoStates'
import type { Order, PaymentState, Stage } from './types/order'
import { DemoBar } from './components/DemoBar'
import { OrderHeader } from './components/OrderHeader'
import { StatusProgress } from './components/StatusProgress'
import { ItemsList } from './components/ItemsList'
import { OrderSummary } from './components/OrderSummary'
import { PayerDetails } from './components/PayerDetails'

const order = orderJson as Order
const defaults = initialState(order)

// В order.json путь абсолютный (/materials/...), а сборка с base: './' может жить в подпапке
const pdfHref = import.meta.env.BASE_URL + order.invoice.url.replace(/^\//, '')

// ?stage=ready&payment=checking — чтобы можно было сразу открыть нужное состояние по ссылке
function readFromUrl(): { stage: Stage; payment: PaymentState } {
  const params = new URLSearchParams(window.location.search)
  const stage = params.get('stage')
  const payment = params.get('payment')
  if (!isStage(stage)) return defaults
  return {
    stage,
    payment: isPaymentState(payment) && isPaymentAllowed(stage, payment) ? payment : defaultPayment(stage),
  }
}

export default function App() {
  const [{ stage, payment }, setDemo] = useState(readFromUrl)
  const state = useMemo(() => buildOrderState(order, stage, payment), [stage, payment])
  const isInitial = stage === defaults.stage && payment === defaults.payment

  useEffect(() => {
    const url = new URL(window.location.href)
    if (isInitial) {
      url.searchParams.delete('stage')
      url.searchParams.delete('payment')
    } else {
      url.searchParams.set('stage', stage)
      url.searchParams.set('payment', payment)
    }
    window.history.replaceState(null, '', url)
  }, [stage, payment, isInitial])

  function changeStage(next: Stage) {
    setDemo((prev) => ({
      stage: next,
      payment: isPaymentAllowed(next, prev.payment) ? prev.payment : defaultPayment(next),
    }))
  }

  function changePayment(next: PaymentState) {
    setDemo((prev) => ({ ...prev, payment: next }))
  }

  return (
    <>
      <DemoBar
        stage={stage}
        payment={payment}
        isInitial={isInitial}
        onStageChange={changeStage}
        onPaymentChange={changePayment}
        onReset={() => setDemo(defaults)}
      />

      <div className="topbar">
        <div className="container topbar__inner">
          <div className="brand">
            <span className="brand__mark">УП</span>
            <span>
              Учебный поставщик <span className="brand__sub">· кабинет покупателя</span>
            </span>
          </div>
          <div className="topbar__user">{order.payer.name}</div>
        </div>
      </div>

      <main className="page">
        <div className="container">
          <OrderHeader order={order} state={state} />

          <div className="layout">
            <div className="layout__main">
              <StatusProgress stage={stage} />
              <ItemsList items={state.items} stage={stage} />
            </div>
            <aside className="layout__aside">
              <OrderSummary
                state={state}
                invoice={order.invoice}
                pdfHref={pdfHref}
                onReportPayment={() => changePayment('checking')}
              />
              <PayerDetails payer={order.payer} />
            </aside>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">Учебный прототип. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.</div>
      </footer>
    </>
  )
}

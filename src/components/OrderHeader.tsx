import { PAYMENT_LABELS, STAGES } from '../data/demoStates'
import type { Order, OrderState, PaymentState, Stage } from '../types/order'
import { formatMoney, plural, shippingRange } from '../utils/format'
import { CheckIcon, ClockIcon, InfoIcon } from './Icons'

interface Props {
  order: Order
  state: OrderState
}

const stageTone: Record<Stage, string> = {
  received: 'neutral',
  matching: 'neutral',
  partial: 'warn',
  ready: 'info',
  shipping: 'ok',
}

const paymentTone: Record<PaymentState, string> = {
  not_issued: 'neutral',
  unpaid: 'warn',
  checking: 'info',
  paid: 'ok',
}

interface Guidance {
  tone: 'action' | 'wait' | 'ok'
  title: string
  text: string
  next?: string
}

function getGuidance(order: Order, state: OrderState): Guidance {
  const total = state.items.length
  const sum = formatMoney(state.totalKopecks)
  const email = order.payer.email
  const pending = state.pendingItems[0]
  const etas = shippingRange(
    state.items.filter((i) => i.status === 'matched' && i.shippingEta).map((i) => i.shippingEta!),
  )

  switch (state.stage) {
    case 'received':
      return {
        tone: 'wait',
        title: 'Заявка принята, менеджер начинает разбор',
        text:
          'Мы получили список из ' + total + ' ' + plural(total, ['позиции', 'позиций', 'позиций']) +
          '. Менеджер сверит наименования и количество и начнёт подбор у поставщиков.',
        next: 'От вас сейчас ничего не требуется. Когда будет готов счёт, пришлём письмо на ' + email + '.',
      }
    case 'matching':
      return {
        tone: 'wait',
        title: 'Идёт подбор товаров',
        text:
          'Подобрано ' + state.matchedCount + ' из ' + total + ' позиций. Цены и сроки по подобранным позициям уже видны ' +
          'в таблице, но до выставления счёта они могут уточняться.',
        next: 'Действий не требуется. Счёт появится после подбора позиций, уведомление придёт на ' + email + '.',
      }
    case 'partial': {
      const pendingName = pending ? ' (' + pending.clientName + ')' : ''
      if (state.payment === 'unpaid') {
        return {
          tone: 'action',
          title: 'Подобрано ' + state.matchedCount + ' из ' + total + ' позиций на сумму ' + sum,
          text:
            'По последней позиции' + pendingName + ' менеджер уточняет наличие у поставщиков. ' +
            'Вы можете скачать предварительный счёт сейчас или дождаться полного расчёта — когда позиция будет подобрана, ' +
            'мы обновим счёт и пришлём уведомление на ' + email + '.',
          next: 'Нужно решение: оплатить предварительный счёт или дождаться полного.',
        }
      }
      if (state.payment === 'checking') {
        return {
          tone: 'wait',
          title: 'Оплата предварительного счёта на проверке',
          text:
            'Платёж по ' + state.matchedCount + ' подобранным позициям получен и проверяется, обычно это занимает до одного рабочего дня. ' +
            'Подбор оставшейся позиции' + pendingName + ' продолжается.',
          next: 'Действий не требуется. Когда оплата подтвердится, пришлём письмо на ' + email + '.',
        }
      }
      return {
        tone: 'ok',
        title: 'Предварительный счёт оплачен',
        text:
          'Оплата по ' + state.matchedCount + ' позициям подтверждена. Как только подберём оставшуюся позицию' + pendingName +
          ', согласуем с вами дополнительный счёт на неё и передадим заказ в отгрузку.',
      }
    }
    case 'ready':
      if (state.payment === 'checking') {
        return {
          tone: 'wait',
          title: 'Оплата на проверке',
          text: 'Платёж поступил в банк и проверяется, обычно это занимает до одного рабочего дня.',
          next: 'Действий не требуется. После подтверждения оплаты заказ сразу уйдёт в комплектацию.',
        }
      }
      return {
        tone: 'action',
        title: 'Все ' + total + ' позиций подобраны, итог — ' + sum,
        text: 'Счёт ' + order.invoice.number + ' готов. После поступления оплаты передадим заказ в отгрузку.',
        next: 'Нужно действие: скачайте счёт и оплатите его.',
      }
    case 'shipping':
      return {
        tone: 'ok',
        title: 'Оплата получена, заказ комплектуется',
        text:
          'Собираем позиции на складе. ' + (etas ? 'Срок отгрузки — ' + etas + ', по каждой позиции он указан в таблице. ' : '') +
          'О готовности к отгрузке сообщим на ' + email + '.',
      }
  }
}

export function OrderHeader({ order, state }: Props) {
  const stage = STAGES.find((s) => s.id === state.stage)!
  const guidance = getGuidance(order, state)
  const Icon = guidance.tone === 'ok' ? CheckIcon : guidance.tone === 'wait' ? ClockIcon : InfoIcon

  return (
    <>
      <div className="breadcrumbs" aria-label="Раздел">
        <span>Мои заявки</span>
        <span aria-hidden="true"> / </span>
        <span>№{order.number}</span>
      </div>

      <header className="order-head">
        <div>
          <h1>Заявка №{order.number}</h1>
          <p className="order-head__meta">
            {state.items.length} позиций · {order.payer.name}
          </p>
        </div>
        <div className="order-head__badges">
          <span className="status-line">
            Обработка
            <span className={'badge badge--' + stageTone[state.stage]}>{stage.title}</span>
          </span>
          <span className="status-line">
            Оплата
            <span className={'badge badge--' + paymentTone[state.payment]}>{PAYMENT_LABELS[state.payment]}</span>
          </span>
        </div>
      </header>

      <div className={'callout callout--' + guidance.tone} role="status">
        <Icon className="callout__icon" width={20} height={20} />
        <div>
          <p className="callout__title">{guidance.title}</p>
          <p className="callout__text">{guidance.text}</p>
          {guidance.next && <p className="callout__next">{guidance.next}</p>}
        </div>
      </div>
    </>
  )
}

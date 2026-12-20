import type { Order, OrderItem, OrderState, PaymentState, Stage, ViewItem } from '../types/order'

export const STAGES: { id: Stage; title: string; short: string; hint: string }[] = [
  {
    id: 'received',
    title: 'Принята в работу',
    short: 'Принята',
    hint: 'Заявка зарегистрирована, менеджер разбирает список',
  },
  {
    id: 'matching',
    title: 'Идёт подбор',
    short: 'Подбор',
    hint: 'Подбираем товары у поставщиков и уточняем сроки',
  },
  {
    id: 'partial',
    title: 'Частично подобрана',
    short: 'Частично',
    hint: 'Есть предварительный счёт, часть позиций уточняется',
  },
  {
    id: 'ready',
    title: 'Предложение готово',
    short: 'Готово',
    hint: 'Все позиции подобраны, счёт можно оплачивать',
  },
  {
    id: 'shipping',
    title: 'Передана в отгрузку',
    short: 'Отгрузка',
    hint: 'Оплата получена, заказ комплектуется на складе',
  },
]

export const PAYMENT_STATES: PaymentState[] = ['not_issued', 'unpaid', 'checking', 'paid']

export const PAYMENT_LABELS: Record<PaymentState, string> = {
  not_issued: 'Счёт не выставлен',
  unpaid: 'Не оплачен',
  checking: 'Оплата на проверке',
  paid: 'Оплачен',
}

const ALLOWED_PAYMENTS: Record<Stage, PaymentState[]> = {
  received: ['not_issued'],
  matching: ['not_issued'],
  partial: ['unpaid', 'checking', 'paid'],
  // оплаченная заявка сразу уходит в отгрузку, поэтому "ready + paid" не бывает
  ready: ['unpaid', 'checking'],
  shipping: ['paid'],
}

export function isPaymentAllowed(stage: Stage, payment: PaymentState): boolean {
  return ALLOWED_PAYMENTS[stage].includes(payment)
}

export function defaultPayment(stage: Stage): PaymentState {
  return ALLOWED_PAYMENTS[stage][0]
}

export function paymentLockReason(stage: Stage, payment: PaymentState): string {
  if (stage === 'received' || stage === 'matching') return 'Счёт ещё не выставлен'
  if (payment === 'not_issued') return 'Счёт на этом этапе уже выставлен'
  if (stage === 'ready' && payment === 'paid') return 'После подтверждения оплаты заявка переходит в отгрузку (этап 5)'
  return 'Отгрузка начинается только после подтверждения оплаты'
}

export function isStage(value: string | null): value is Stage {
  return STAGES.some((s) => s.id === value)
}

export function isPaymentState(value: string | null): value is PaymentState {
  return PAYMENT_STATES.includes(value as PaymentState)
}

export function initialState(order: Order): { stage: Stage; payment: PaymentState } {
  if (order.paymentStatus === 'paid') return { stage: 'shipping', payment: 'paid' }
  if (order.processedCount === 0) return { stage: 'received', payment: 'not_issued' }
  if (order.processedCount < order.totalCount) return { stage: 'partial', payment: 'unpaid' }
  return { stage: 'ready', payment: 'unpaid' }
}

// На этапе подбора показываем, что часть позиций уже нашли, а часть ещё нет
const MATCHED_WHILE_MATCHING = new Set([1, 2, 3, 6, 8])

// Условное предложение по позиции 10 — только для демонстрации полного состояния 10 из 10.
// В order.json его нет, в учебный PDF оно не попадает.
const DEMO_OFFERS: Record<number, Partial<OrderItem>> = {
  10: {
    supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
    supplierSku: 'DEMO-010',
    unitPriceKopecks: 148000,
    lineTotalKopecks: 592000,
    shippingEta: '5-7 рабочих дней после оплаты',
    status: 'matched',
  },
}

function asPending(item: OrderItem): ViewItem {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }
}

function itemForStage(item: OrderItem, stage: Stage): ViewItem {
  switch (stage) {
    case 'received':
      return asPending(item)
    case 'matching':
      return MATCHED_WHILE_MATCHING.has(item.id) ? item : asPending(item)
    case 'partial':
      return item
    case 'ready':
    case 'shipping': {
      const offer = DEMO_OFFERS[item.id]
      if (item.status === 'pending' && offer) return { ...item, ...offer, isDemoOffer: true }
      return item
    }
  }
}

export function buildOrderState(order: Order, stage: Stage, payment: PaymentState): OrderState {
  const items = order.items.map((item) => itemForStage(item, stage))
  const matched = items.filter((i) => i.status === 'matched')
  const totalKopecks = matched.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0)

  if (import.meta.env.DEV && stage === 'partial' && totalKopecks !== order.totalKopecks) {
    console.warn('Сумма позиций не сходится с totalKopecks из order.json', totalKopecks, order.totalKopecks)
  }

  return {
    stage,
    payment,
    items,
    matchedCount: matched.length,
    pendingItems: items.filter((i) => i.status === 'pending'),
    totalKopecks,
    invoiceAvailable: payment !== 'not_issued',
  }
}

import { describe, expect, it } from 'vitest'
import orderJson from '../data/order.json'
import {
  PAYMENT_STATES,
  STAGES,
  buildOrderState,
  defaultPayment,
  initialState,
  isPaymentAllowed,
} from '../data/demoStates'
import type { Order, PaymentState, Stage } from '../types/order'
import { formatMoney, shippingRange } from '../utils/format'

const order = orderJson as Order

describe('order.json calculations and null handling', () => {
  it('starts in partial + unpaid state for order #853933', () => {
    expect(initialState(order)).toEqual({ stage: 'partial', payment: 'unpaid' })
  })

  it('computes preliminary total in kopecks accurately as 131 786 ₽', () => {
    const state = buildOrderState(order, 'partial', 'unpaid')
    expect(state.totalKopecks).toBe(13178600)
    expect(state.totalKopecks).toBe(order.totalKopecks)
    // Normalize non-breaking spaces used by Intl.NumberFormat
    expect(formatMoney(state.totalKopecks).replace(/\u00a0/g, ' ')).toBe('131 786 ₽')
  })

  it('excludes pending item #10 from matchedCount and never produces 0 ₽', () => {
    const state = buildOrderState(order, 'partial', 'unpaid')
    expect(state.items).toHaveLength(10)
    expect(state.matchedCount).toBe(9)
    expect(state.pendingItems).toHaveLength(1)

    const item10 = state.pendingItems[0]
    expect(item10.id).toBe(10)
    expect(item10.status).toBe('pending')
    expect(item10.unitPriceKopecks).toBeNull()
    expect(item10.lineTotalKopecks).toBeNull()
    expect(item10.supplierName).toBeNull()
    expect(item10.shippingEta).toBeNull()
  })

  it('formats combined shipping range cleanly without awkward phrasing', () => {
    expect(
      shippingRange(['2-3 рабочих дня после оплаты', '5-7 рабочих дней после оплаты']),
    ).toBe('2–7 рабочих дней после оплаты')
    expect(shippingRange(['2-3 рабочих дня после оплаты'])).toBe('2–3 рабочих дня после оплаты')
    expect(shippingRange([])).toBeNull()
  })
})

describe('processing stage & payment status matrix', () => {
  const expectedAllowed: Record<Stage, PaymentState[]> = {
    received: ['not_issued'],
    matching: ['not_issued'],
    partial: ['unpaid', 'checking', 'paid'],
    ready: ['unpaid', 'checking'],
    shipping: ['paid'],
  }

  it('enforces valid and invalid combinations across all 5 stages × 4 payment states', () => {
    expect(STAGES).toHaveLength(5)
    expect(PAYMENT_STATES).toHaveLength(4)

    for (const stage of STAGES) {
      for (const payment of PAYMENT_STATES) {
        const shouldBeAllowed = expectedAllowed[stage.id].includes(payment)
        expect(isPaymentAllowed(stage.id, payment)).toBe(shouldBeAllowed)
      }
      expect(isPaymentAllowed(stage.id, defaultPayment(stage.id))).toBe(true)
    }
  })

  it('aligns confirmed payment with shipping rather than ready', () => {
    expect(isPaymentAllowed('ready', 'paid')).toBe(false)
    expect(isPaymentAllowed('shipping', 'paid')).toBe(true)
    expect(isPaymentAllowed('shipping', 'unpaid')).toBe(false)
    expect(defaultPayment('shipping')).toBe('paid')
  })

  it('marks invoice unavailable only when payment is not_issued', () => {
    expect(buildOrderState(order, 'received', 'not_issued').invoiceAvailable).toBe(false)
    expect(buildOrderState(order, 'matching', 'not_issued').invoiceAvailable).toBe(false)
    expect(buildOrderState(order, 'partial', 'unpaid').invoiceAvailable).toBe(true)
    expect(buildOrderState(order, 'ready', 'checking').invoiceAvailable).toBe(true)
    expect(buildOrderState(order, 'shipping', 'paid').invoiceAvailable).toBe(true)
  })
})

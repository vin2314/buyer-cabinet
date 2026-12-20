export type ItemStatus = 'matched' | 'pending'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
}

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface Order {
  number: string
  paymentStatus: 'unpaid' | 'paid'
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  processingNote: string
}

export type Stage = 'received' | 'matching' | 'partial' | 'ready' | 'shipping'

export type PaymentState = 'not_issued' | 'unpaid' | 'checking' | 'paid'

export interface ViewItem extends OrderItem {
  isDemoOffer?: boolean
}

export interface OrderState {
  stage: Stage
  payment: PaymentState
  items: ViewItem[]
  matchedCount: number
  pendingItems: ViewItem[]
  totalKopecks: number
  invoiceAvailable: boolean
}

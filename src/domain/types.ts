
// Статусы обработки заявки
export type OrderStatus =
    | 'sent'
    | 'received'
    | 'matching'
    | 'customer_decision'
    | 'offer_ready'
    | 'awaiting_payment'
    | 'procuring'
    | 'ready_for_handover'
    | 'completed'
    | 'cancelled'

// Статусы товарной позиции
export type ItemStatus =
    | 'waiting'
    | 'pending'
    | 'matched'
    | 'unavailable'
    | 'ordered'
    | 'received'
    | 'handed_over'
    | 'cancelled'

// Статусы оплаты
export type PaymentStatus =
    | 'unpaid'
    | 'pending'
    | 'paid'

// Причины недоступности позиции
export type UnavailabilityReason =
    | 'matching_failed'
    | 'supplier_refusal'

// Реквизиты плательщика
export interface Payer {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
    note: string
}

// Информация о счёте
export interface Invoice {
    number: string
    filename: string
    url: string
    isTraining: boolean
    note: string
}

// Товарная позиция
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
    unavailabilityReason?: UnavailabilityReason
}

// Исходные данные заявки
export interface SourceOrder {
    number: string
    paymentStatus: PaymentStatus
    processedCount: number
    totalCount: number
    currency: string
    totalKopecks: number
    payer: Payer
    invoice: Invoice
    items: OrderItem[]
    processingNote: string
}

// Рабочее состояние заявки
export interface OrderState {
    number: string
    status: OrderStatus
    paymentStatus: PaymentStatus
    currency: string
    payer: Payer
    items: OrderItem[]
    paidAmountKopecks: number | null
}


// Данные подобранного товара
export interface SupplierOffer {
    supplierName: string
    supplierSku: string
    unitPriceKopecks: number
    shippingEta: string | null
}

// События обработки заявки
export type OrderEvent =
    | { type: 'receive_order' }
    | { type: 'start_matching' }
    | { type: 'match_item'; itemId: number; offer: SupplierOffer }
    | { type: 'fail_matching'; itemId: number }
    | { type: 'accept_partial' }
    | { type: 'cancel_order' }
    | { type: 'request_payment' }
    | { type: 'confirm_payment' }
    | { type: 'supplier_refusal'; itemId: number }
    | { type: 'receive_item'; itemId: number }
    | { type: 'handover_order' }

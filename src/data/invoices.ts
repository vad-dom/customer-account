
import orderJson from '../../materials/order.json'
import type {
    Invoice,
    OrderState,
    OrderItem,
} from '../domain/types'
import { calculateTotalKopecks } from '../domain/calculations'

type InvoiceItem = Pick<
    OrderItem,
    | 'id'
    | 'supplierName'
    | 'supplierSku'
    | 'quantity'
    | 'unit'
    | 'unitPriceKopecks'
    | 'lineTotalKopecks'
>

const originalInvoiceItems = orderJson.items.filter(
    (item) => item.status === 'matched',
)

const fullInvoiceItems = orderJson.items.map((item) =>
    item.id === 10
        ? {
            ...item,
            supplierName: 'Тройник ПВХ DN160/110, 45°',
            supplierSku: 'DEMO-010',
            unitPriceKopecks: 125000,
            lineTotalKopecks: 500000,
        }
        : item,
)

function matchesInvoice(
    items: readonly OrderItem[],
    invoiceItems: readonly InvoiceItem[],
): boolean {
    const activeItems = items.filter(
        (item) => item.status !== 'cancelled',
    )

    if (activeItems.length !== invoiceItems.length) {
        return false
    }

    return invoiceItems.every((original) =>
        activeItems.some((item) =>
            item.id === original.id &&
            item.supplierName === original.supplierName &&
            item.supplierSku === original.supplierSku &&
            item.quantity === original.quantity &&
            item.unit === original.unit &&
            item.unitPriceKopecks === original.unitPriceKopecks &&
            item.lineTotalKopecks === original.lineTotalKopecks,
        ),
    )
}

export function getAvailableInvoice(
    order: OrderState,
): Invoice | null {
    const allowedStatuses: OrderState['status'][] = [
        'awaiting_payment',
        'procuring',
        'ready_for_handover',
        'completed',
    ]

    if (
        !allowedStatuses.includes(order.status) ||
        order.currency !== orderJson.currency
    ) {
        return null
    }

    const total = calculateTotalKopecks(order.items)

    if (
        total === orderJson.totalKopecks &&
        matchesInvoice(order.items, originalInvoiceItems)
    ) {
        return {
            ...orderJson.invoice,
            url: `${import.meta.env.BASE_URL}materials/${orderJson.invoice.filename}`,
        }
    }

    if (
        total === 13678600 &&
        matchesInvoice(order.items, fullInvoiceItems)
    ) {
        return {
            ...orderJson.invoice,
            number: 'DEMO-853933-FULL',
            filename: 'invoice-demo-full.pdf',
            url: `${import.meta.env.BASE_URL}materials/invoice-demo-full.pdf`,
        }
    }

    return null
}

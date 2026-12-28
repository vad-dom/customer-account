
import orderJson from '../../materials/order.json'
import type { OrderState, OrderItem } from '../domain/types'
import { calculateTotalKopecks } from '../domain/calculations'

const invoiceItems = orderJson.items.filter(
    (item) => item.status === 'matched',
)

function matchesOriginalInvoice(
    items: readonly OrderItem[],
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

export function getAvailableInvoice(order: OrderState) {
    const allowedStatuses: OrderState['status'][] = [
        'awaiting_payment',
        'procuring',
        'ready_for_handover',
        'completed',
    ]

    if (!allowedStatuses.includes(order.status)) {
        return null
    }

    if (
        order.currency !== orderJson.currency ||
        calculateTotalKopecks(order.items) !== orderJson.totalKopecks ||
        !matchesOriginalInvoice(order.items)
    ) {
        return null
    }

    return {
        ...orderJson.invoice,
        url: `${import.meta.env.BASE_URL}materials/${orderJson.invoice.filename}`,
    }
}

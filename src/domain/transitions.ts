
import type {
    OrderEvent,
    OrderItem,
    OrderState,
    OrderStatus,
    ItemStatus,
} from './types'
import { calculateTotalKopecks } from './calculations'

function requireOrderStatus(
    order: OrderState,
    expected: OrderStatus,
): void {
    if (order.status !== expected) {
        throw new Error(
            `Действие недоступно в состоянии заявки "${order.status}"`,
        )
    }
}

function requireItem(
    order: OrderState,
    itemId: number,
    expected: ItemStatus,
): OrderItem {
    const item = order.items.find((item) => item.id === itemId)

    if (!item) {
        throw new Error(`Позиция №${itemId} не найдена`)
    }

    if (item.status !== expected) {
        throw new Error(
            `Действие недоступно для позиции №${itemId} в состоянии "${item.status}"`,
        )
    }

    return item
}

function updateMatchingStatus(order: OrderState): void {
    const hasPending = order.items.some(
        (item) => item.status === 'pending',
    )

    if (hasPending) {
        return
    }

    const hasUnavailable = order.items.some(
        (item) => item.status === 'unavailable',
    )

    order.status = hasUnavailable
        ? 'customer_decision'
        : 'offer_ready'
}

function updateProcurementStatus(order: OrderState): void {
    const activeItems = order.items.filter(
        (item) => item.status !== 'cancelled',
    )

    const allReceived =
        activeItems.length > 0 &&
        activeItems.every((item) => item.status === 'received')

    order.status = allReceived
        ? 'ready_for_handover'
        : 'procuring'
}

export function applyOrderEvent(
    current: OrderState,
    event: OrderEvent,
): OrderState {
    const order: OrderState = {
        ...current,
        items: current.items.map((item) => ({ ...item })),
    }

    switch (event.type) {
        case 'receive_order': {
            requireOrderStatus(order, 'sent')
            order.status = 'received'
            break
        }

        case 'start_matching': {
            requireOrderStatus(order, 'received')

            for (const item of order.items) {
                if (item.status === 'waiting') {
                    item.status = 'pending'
                }
            }

            order.status = 'matching'
            break
        }

        case 'match_item': {
            requireOrderStatus(order, 'matching')

            const item = requireItem(
                order,
                event.itemId,
                'pending',
            )

            const offer = event.offer
            const lineTotalKopecks =
                item.quantity * offer.unitPriceKopecks

            if (
                !offer.supplierName.trim() ||
                !offer.supplierSku.trim() ||
                !Number.isSafeInteger(offer.unitPriceKopecks) ||
                offer.unitPriceKopecks < 0 ||
                !Number.isSafeInteger(lineTotalKopecks) ||
                lineTotalKopecks < 0
            ) {
                throw new Error('Некорректное предложение поставщика')
            }

            Object.assign(item, offer, {
                lineTotalKopecks,
                status: 'matched',
            })

            updateMatchingStatus(order)
            break
        }

        case 'fail_matching': {
            requireOrderStatus(order, 'matching')

            const item = requireItem(
                order,
                event.itemId,
                'pending',
            )

            item.status = 'unavailable'
            item.unavailabilityReason = 'matching_failed'

            updateMatchingStatus(order)
            break
        }

        case 'accept_partial': {
            requireOrderStatus(order, 'customer_decision')

            const hasAvailableItems = order.items.some(
                (item) =>
                    item.status === 'matched' ||
                    item.status === 'ordered' ||
                    item.status === 'received',
            )

            if (!hasAvailableItems) {
                throw new Error('Нет доступных товаров')
            }

            for (const item of order.items) {
                if (item.status === 'unavailable') {
                    item.status = 'cancelled'
                }
            }

            if (order.paymentStatus === 'paid') {
                updateProcurementStatus(order)
            } else {
                order.status = 'offer_ready'
            }

            break
        }

        case 'cancel_order': {
            requireOrderStatus(order, 'customer_decision')

            for (const item of order.items) {
                if (
                    item.status !== 'received' &&
                    item.status !== 'handed_over'
                ) {
                    item.status = 'cancelled'
                }
            }

            order.status = 'cancelled'
            break
        }

        case 'request_payment': {
            requireOrderStatus(order, 'offer_ready')

            order.status = 'awaiting_payment'
            order.paymentStatus = 'pending'
            break
        }

        case 'confirm_payment': {
            requireOrderStatus(order, 'awaiting_payment')

            if (order.paymentStatus !== 'pending') {
                throw new Error('Заявка не ожидает оплаты')
            }

            order.paidAmountKopecks =
                calculateTotalKopecks(order.items)

            order.paymentStatus = 'paid'

            for (const item of order.items) {
                if (item.status === 'matched') {
                    item.status = 'ordered'
                }
            }

            order.status = 'procuring'
            break
        }

        case 'supplier_refusal': {
            requireOrderStatus(order, 'procuring')

            const item = requireItem(
                order,
                event.itemId,
                'ordered',
            )

            item.status = 'unavailable'
            item.unavailabilityReason = 'supplier_refusal'

            order.status = 'customer_decision'
            break
        }

        case 'receive_item': {
            requireOrderStatus(order, 'procuring')

            const item = requireItem(
                order,
                event.itemId,
                'ordered',
            )

            item.status = 'received'

            updateProcurementStatus(order)
            break
        }

        case 'handover_order': {
            requireOrderStatus(order, 'ready_for_handover')

            for (const item of order.items) {
                if (item.status === 'received') {
                    item.status = 'handed_over'
                }
            }

            order.status = 'completed'
            break
        }

        default: {
            const unexpected: never = event
            throw new Error(
                `Неизвестное событие: ${JSON.stringify(unexpected)}`,
            )
        }
    }

    return order
}

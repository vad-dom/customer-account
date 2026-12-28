
import type { OrderItem, OrderState } from './types'

// Статусы позиций, для которых товар уже подобран
const matchedStatuses: ReadonlySet<OrderItem['status']> = new Set([
    'matched',
    'ordered',
    'received',
    'handed_over',
])

// Расчёт текущей стоимости заявки в копейках
export function calculateTotalKopecks(
    items: readonly OrderItem[],
): number {
    return items.reduce((total, item) => {
        if (
            item.status === 'cancelled' ||
            item.status === 'unavailable' ||
            item.lineTotalKopecks === null
        ) {
            return total
        }

        return total + item.lineTotalKopecks
    }, 0)
}

// Расчёт прогресса подбора
export function calculateMatchingProgress(
    items: readonly OrderItem[],
) {
    const activeItems = items.filter(
        (item) => item.status !== 'cancelled',
    )

    const matchedCount = activeItems.filter(
        (item) => matchedStatuses.has(item.status),
    ).length

    return {
        matchedCount,
        totalCount: activeItems.length,
    }
}

// Определение предварительной суммы
export function isTotalPreliminary(order: OrderState): boolean {
    return (
        order.status === 'sent' ||
        order.status === 'received' ||
        order.status === 'matching' ||
        order.status === 'customer_decision'
    )
}

// Форматирование денежного значения
export function formatMoney(
    kopecks: number | null,
    currency = 'RUB',
): string {
    if (kopecks === null) {
        return '—'
    }

    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(kopecks / 100)
}

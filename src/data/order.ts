
import orderJson from '../../materials/order.json'
import type { SourceOrder, OrderState } from '../domain/types'

const sourceOrder: SourceOrder = {
    ...orderJson,
    paymentStatus: 'unpaid',
    items: orderJson.items.map((item) => {
        if (item.status !== 'matched' && item.status !== 'pending') {
            throw new Error(`Недопустимый статус позиции №${item.id}`)
        }

        return {
            ...item,
            status: item.status,
        }
    }),
}

function validateSourceOrder(order: SourceOrder): void {
    if (orderJson.paymentStatus !== order.paymentStatus) {
        throw new Error('Некорректный начальный статус оплаты')
    }

    if (order.items.length !== order.totalCount) {
        throw new Error('Количество позиций не соответствует исходным данным')
    }

    const ids = new Set(order.items.map((item) => item.id))

    if (ids.size !== order.items.length) {
        throw new Error('Обнаружены повторяющиеся идентификаторы позиций')
    }

    const matchedItems = order.items.filter(
        (item) => item.status === 'matched',
    )

    if (matchedItems.length !== order.processedCount) {
        throw new Error('Некорректное количество подобранных позиций')
    }

    for (const item of order.items) {
        if (item.status === 'matched') {
            if (
                !item.supplierName ||
                !item.supplierSku ||
                item.unitPriceKopecks === null ||
                item.lineTotalKopecks === null ||
                !Number.isSafeInteger(item.unitPriceKopecks) ||
                !Number.isSafeInteger(item.lineTotalKopecks) ||
                item.unitPriceKopecks < 0 ||
                item.lineTotalKopecks !== item.quantity * item.unitPriceKopecks
            ) {
                throw new Error(`Некорректное предложение по позиции №${item.id}`)
            }
        }

        if (item.status === 'pending') {
            if (
                item.unitPriceKopecks !== null ||
                item.lineTotalKopecks !== null
            ) {
                throw new Error(`Необработанная позиция №${item.id} содержит цену`)
            }
        }
    }

    const totalKopecks = matchedItems.reduce(
        (sum, item) => sum + (item.lineTotalKopecks ?? 0),
        0,
    )

    if (totalKopecks !== order.totalKopecks) {
        throw new Error('Итоговая сумма не соответствует исходным данным')
    }
}

validateSourceOrder(sourceOrder)

export function createInitialOrder(): OrderState {
    return {
        number: sourceOrder.number,
        status: 'matching',
        paymentStatus: sourceOrder.paymentStatus,
        currency: sourceOrder.currency,
        payer: { ...sourceOrder.payer },
        items: sourceOrder.items.map((item) => ({ ...item })),
        paidAmountKopecks: null,
    }
}

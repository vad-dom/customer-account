
import type {
    OrderState,
    SupplierOffer,
} from '../domain/types'
import { applyOrderEvent } from '../domain/transitions'
import { createInitialOrder } from './order'

export type ScenarioId =
    | 'initial'
    | 'new_order'
    | 'partial_matching'
    | 'full_matching'
    | 'supplier_refusal'

// Демонстрационное предложение для позиции №10
export const demoOffer: Readonly<SupplierOffer> = {
    supplierName: 'Тройник ПВХ DN160/110, 45°',
    supplierSku: 'DEMO-010',
    unitPriceKopecks: 125000,
    shippingEta: '5-7 рабочих дней после оплаты',
}

export const scenarios: ReadonlyArray<{
    id: ScenarioId
    label: string
}> = [
        { id: 'initial', label: 'Исходная заявка' },
        { id: 'new_order', label: 'Новая заявка' },
        { id: 'partial_matching', label: 'Неполный подбор' },
        { id: 'full_matching', label: 'Полный подбор' },
        { id: 'supplier_refusal', label: 'Отказ поставщика' },
    ]

export function createScenario(
    scenarioId: ScenarioId,
): OrderState {
    const initial = createInitialOrder()

    switch (scenarioId) {
        case 'initial':
            return initial

        case 'new_order':
            return {
                ...initial,
                status: 'sent',
                items: initial.items.map((item) => ({
                    ...item,
                    supplierName: null,
                    supplierSku: null,
                    unitPriceKopecks: null,
                    lineTotalKopecks: null,
                    shippingEta: null,
                    status: 'waiting',
                })),
            }

        case 'partial_matching':
            return applyOrderEvent(initial, {
                type: 'fail_matching',
                itemId: 10,
            })

        case 'full_matching':
            return applyOrderEvent(initial, {
                type: 'match_item',
                itemId: 10,
                offer: demoOffer,
            })

        case 'supplier_refusal': {
            let order = createScenario('partial_matching')

            order = applyOrderEvent(order, {
                type: 'accept_partial',
            })

            order = applyOrderEvent(order, {
                type: 'request_payment',
            })

            order = applyOrderEvent(order, {
                type: 'confirm_payment',
            })

            return applyOrderEvent(order, {
                type: 'supplier_refusal',
                itemId: 9,
            })
        }

        default: {
            const unexpected: never = scenarioId
            throw new Error(`Неизвестный сценарий: ${unexpected}`)
        }
    }
}

// Получение демонстрационного предложения по позиции
export function getDemoOffer(
    itemId: number,
): SupplierOffer {
    if (itemId === 10) {
        return { ...demoOffer }
    }

    const item = createInitialOrder().items.find(
        (item) => item.id === itemId,
    )

    if (
        !item ||
        item.supplierName === null ||
        item.supplierSku === null ||
        item.unitPriceKopecks === null
    ) {
        throw new Error(
            `Нет демонстрационного предложения для позиции №${itemId}`,
        )
    }

    return {
        supplierName: item.supplierName,
        supplierSku: item.supplierSku,
        unitPriceKopecks: item.unitPriceKopecks,
        shippingEta: item.shippingEta,
    }
}

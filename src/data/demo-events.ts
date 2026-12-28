
import type { OrderState, OrderEvent } from '../domain/types'
import { getDemoOffer } from './scenarios'

export interface DemoEventOption {
    id: string
    label: string
    event: OrderEvent
}

export function getAvailableDemoEvents(
    order: OrderState,
): DemoEventOption[] {
    switch (order.status) {
        case 'sent':
            return [
                {
                    id: 'receive_order',
                    label: 'Получить заявку',
                    event: { type: 'receive_order' },
                },
            ]

        case 'received':
            return [
                {
                    id: 'start_matching',
                    label: 'Начать подбор товаров',
                    event: { type: 'start_matching' },
                },
            ]

        case 'matching': {
            const events: DemoEventOption[] = []

            for (const item of order.items) {
                if (item.status !== 'pending') {
                    continue
                }

                events.push(
                    {
                        id: `match_item_${item.id}`,
                        label: `Подобрать позицию №${item.id}`,
                        event: {
                            type: 'match_item',
                            itemId: item.id,
                            offer: getDemoOffer(item.id),
                        },
                    },
                    {
                        id: `fail_matching_${item.id}`,
                        label: `Не удалось подобрать позицию №${item.id}`,
                        event: {
                            type: 'fail_matching',
                            itemId: item.id,
                        },
                    },
                )
            }

            return events
        }

        case 'offer_ready':
            return [
                {
                    id: 'request_payment',
                    label: 'Подготовить счёт к оплате',
                    event: { type: 'request_payment' },
                },
            ]

        case 'awaiting_payment':
            return [
                {
                    id: 'confirm_payment',
                    label: 'Подтвердить оплату',
                    event: { type: 'confirm_payment' },
                },
            ]

        case 'procuring': {
            const events: DemoEventOption[] = []

            for (const item of order.items) {
                if (item.status !== 'ordered') {
                    continue
                }

                events.push(
                    {
                        id: `receive_item_${item.id}`,
                        label: `Получить позицию №${item.id}`,
                        event: {
                            type: 'receive_item',
                            itemId: item.id,
                        },
                    },
                    {
                        id: `supplier_refusal_${item.id}`,
                        label: `Отказ поставщика по позиции №${item.id}`,
                        event: {
                            type: 'supplier_refusal',
                            itemId: item.id,
                        },
                    },
                )
            }

            return events
        }

        case 'ready_for_handover':
            return [
                {
                    id: 'handover_order',
                    label: 'Выдать заказ покупателю',
                    event: { type: 'handover_order' },
                },
            ]

        default:
            return []
    }
}

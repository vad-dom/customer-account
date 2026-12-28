
import { createInitialOrder } from '../src/data/order'
import { createScenario, getDemoOffer } from '../src/data/scenarios'
import {
    calculateTotalKopecks,
    calculateMatchingProgress,
    isTotalPreliminary,
} from '../src/domain/calculations'
import { applyOrderEvent } from '../src/domain/transitions'

export function runChecks(): void {
    let passed = 0

    function check(condition: boolean, message: string): void {
        if (!condition) {
            throw new Error(`Проверка не пройдена: ${message}`)
        }

        passed++
        console.info(`✓ ${message}`)
    }

    function checkRejected(
        action: () => unknown,
        message: string,
    ): void {
        let rejected = false

        try {
            action()
        } catch {
            rejected = true
        }

        check(rejected, message)
    }

    console.group('Проверка бизнес-логики')

    // Исходное состояние
    const initial = createInitialOrder()
    const snapshot = JSON.stringify(initial)
    const progress = calculateMatchingProgress(initial.items)

    check(initial.number === '853933', 'Номер заявки')
    check(initial.status === 'matching', 'Начальный статус')
    check(progress.matchedCount === 9, 'Подобрано 9 позиций')
    check(progress.totalCount === 10, 'Всего 10 позиций')
    check(
        calculateTotalKopecks(initial.items) === 13178600,
        'Исходная сумма',
    )
    check(
        isTotalPreliminary(initial),
        'Исходная сумма предварительная',
    )
    check(
        initial.items.find((item) => item.id === 10)
            ?.unitPriceKopecks === null,
        'Отсутствующая цена не равна нулю',
    )

    // Полный цикл новой заявки
    let order = createScenario('new_order')

    check(order.status === 'sent', 'Новая заявка')
    check(
        order.items.every((item) => item.status === 'waiting'),
        'Позиции ожидают подбора',
    )

    order = applyOrderEvent(order, { type: 'receive_order' })
    check(order.status === 'received', 'Получение заявки')

    order = applyOrderEvent(order, { type: 'start_matching' })
    check(order.status === 'matching', 'Начало подбора')

    for (const item of order.items) {
        order = applyOrderEvent(order, {
            type: 'match_item',
            itemId: item.id,
            offer: getDemoOffer(item.id),
        })
    }

    check(order.status === 'offer_ready', 'Полный подбор')
    check(
        calculateMatchingProgress(order.items).matchedCount === 10,
        'Подобраны все 10 позиций',
    )
    check(
        calculateTotalKopecks(order.items) === 13678600,
        'Сумма полного предложения',
    )
    check(
        !isTotalPreliminary(order),
        'Полное предложение не предварительное',
    )

    order = applyOrderEvent(order, { type: 'request_payment' })

    check(
        order.status === 'awaiting_payment' &&
        order.paymentStatus === 'pending',
        'Ожидание оплаты',
    )

    order = applyOrderEvent(order, { type: 'confirm_payment' })

    check(
        order.status === 'procuring' &&
        order.paymentStatus === 'paid',
        'Оплата и начало закупки',
    )
    check(
        order.paidAmountKopecks === 13678600,
        'Сохранение оплаченной суммы',
    )
    check(
        order.items.every((item) => item.status === 'ordered'),
        'Все позиции заказаны',
    )

    for (const item of order.items) {
        order = applyOrderEvent(order, {
            type: 'receive_item',
            itemId: item.id,
        })
    }

    check(
        order.status === 'ready_for_handover',
        'Готовность к выдаче',
    )

    order = applyOrderEvent(order, { type: 'handover_order' })

    check(order.status === 'completed', 'Выполнение заказа')
    check(
        order.items.every((item) => item.status === 'handed_over'),
        'Все позиции выданы',
    )

    // Частичный подбор до оплаты
    const partial = createScenario('partial_matching')

    check(
        partial.status === 'customer_decision',
        'Необходимо решение покупателя',
    )
    check(
        partial.items.find((item) => item.id === 10)
            ?.unavailabilityReason === 'matching_failed',
        'Причина невозможности подбора',
    )

    const accepted = applyOrderEvent(partial, {
        type: 'accept_partial',
    })

    check(
        accepted.status === 'offer_ready',
        'Согласие на частичное предложение',
    )
    check(
        calculateMatchingProgress(accepted.items).totalCount === 9,
        'Исключённая позиция не учитывается в прогрессе',
    )
    check(
        calculateTotalKopecks(accepted.items) === 13178600,
        'Сумма частичного предложения',
    )
    check(
        accepted.items.length === 10,
        'Исключённая позиция сохранена в истории',
    )

    const cancelled = applyOrderEvent(partial, {
        type: 'cancel_order',
    })

    check(cancelled.status === 'cancelled', 'Отмена заявки')
    check(
        cancelled.items.every((item) => item.status === 'cancelled'),
        'Исключение позиций при отмене',
    )

    // Отказ поставщика после оплаты
    const refused = createScenario('supplier_refusal')

    check(
        refused.status === 'customer_decision',
        'Решение покупателя после отказа поставщика',
    )
    check(
        refused.paymentStatus === 'paid',
        'Сохранение статуса оплаты',
    )
    check(
        refused.paidAmountKopecks === 13178600,
        'Сохранение первоначальной оплаченной суммы',
    )
    check(
        calculateTotalKopecks(refused.items) === 11454400,
        'Пересчёт стоимости после отказа поставщика',
    )
    check(
        isTotalPreliminary(refused),
        'Несогласованная сумма предварительная',
    )

    let continued = applyOrderEvent(refused, {
        type: 'accept_partial',
    })

    check(
        continued.status === 'procuring',
        'Продолжение закупки без повторной оплаты',
    )
    check(
        calculateMatchingProgress(continued.items).totalCount === 8,
        'Согласованный состав после отказа поставщика',
    )

    for (const item of continued.items) {
        if (item.status === 'ordered') {
            continued = applyOrderEvent(continued, {
                type: 'receive_item',
                itemId: item.id,
            })
        }
    }

    check(
        continued.status === 'ready_for_handover',
        'Готовность частичного заказа к выдаче',
    )

    continued = applyOrderEvent(continued, {
        type: 'handover_order',
    })

    check(
        continued.status === 'completed',
        'Выполнение частичного заказа',
    )

    const cancelledPaid = applyOrderEvent(refused, {
        type: 'cancel_order',
    })

    check(
        cancelledPaid.status === 'cancelled' &&
        cancelledPaid.paymentStatus === 'paid' &&
        cancelledPaid.paidAmountKopecks === 13178600,
        'Сохранение информации об оплате при отмене',
    )

    // Полностью неудачный подбор
    let unavailable = createScenario('new_order')

    unavailable = applyOrderEvent(unavailable, {
        type: 'receive_order',
    })

    unavailable = applyOrderEvent(unavailable, {
        type: 'start_matching',
    })

    for (const item of unavailable.items) {
        unavailable = applyOrderEvent(unavailable, {
            type: 'fail_matching',
            itemId: item.id,
        })
    }

    check(
        unavailable.status === 'customer_decision',
        'Все позиции недоступны',
    )

    checkRejected(
        () => applyOrderEvent(unavailable, {
            type: 'accept_partial',
        }),
        'Нельзя согласовать пустой заказ',
    )

    // Недопустимые переходы
    checkRejected(
        () => applyOrderEvent(initial, {
            type: 'confirm_payment',
        }),
        'Нельзя подтвердить оплату во время подбора',
    )

    checkRejected(
        () => applyOrderEvent(initial, {
            type: 'handover_order',
        }),
        'Нельзя выдать неподготовленный заказ',
    )

    checkRejected(
        () => applyOrderEvent(initial, {
            type: 'fail_matching',
            itemId: 999,
        }),
        'Несуществующая позиция отклоняется',
    )

    checkRejected(
        () => applyOrderEvent(initial, {
            type: 'fail_matching',
            itemId: 1,
        }),
        'Недопустимый статус позиции отклоняется',
    )

    checkRejected(
        () => applyOrderEvent(cancelled, {
            type: 'confirm_payment',
        }),
        'Отменённую заявку нельзя оплатить',
    )

    // Независимость состояний
    applyOrderEvent(initial, {
        type: 'fail_matching',
        itemId: 10,
    })

    check(
        JSON.stringify(initial) === snapshot,
        'Обработка события не изменяет переданное состояние',
    )

    check(
        JSON.stringify(createInitialOrder()) === snapshot,
        'Восстановление исходного состояния',
    )

    console.info(`Все проверки пройдены: ${passed}`)
    console.groupEnd()
}

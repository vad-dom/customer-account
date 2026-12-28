
<script setup lang="ts">
import { computed } from 'vue'
import type { OrderState, OrderStatus, OrderEvent } from '../domain/types'
import { calculateMatchingProgress } from '../domain/calculations'
import OrderTimeline from './OrderTimeline.vue'

const props = defineProps<{
  order: OrderState
}>()

const emit = defineEmits<{
  'apply-event': [event: OrderEvent]
}>()

const canAcceptPartial = computed(() =>
  props.order.status === 'customer_decision' &&
  props.order.items.some(
    (item) =>
      item.status === 'matched' ||
      item.status === 'ordered' ||
      item.status === 'received',
  ),
)

const statusInfo: Record<
  OrderStatus,
  { title: string; description: string; action: string }
> = {
  sent: {
    title: 'Заявка отправлена',
    description: 'Ваша заявка ожидает обработки.',
    action: 'Сейчас от вас ничего не требуется.',
  },
  received: {
    title: 'Заявка получена',
    description: 'Заявка принята в обработку.',
    action: 'Сейчас от вас ничего не требуется.',
  },
  matching: {
    title: 'Подбираем товары',
    description: 'Подбираем предложения поставщиков по вашей заявке.',
    action: 'Сейчас от вас ничего не требуется.',
  },
  customer_decision: {
    title: 'Нужно ваше решение',
    description: 'Не все товары могут быть поставлены.',
    action: 'Необходимо принять решение по составу заявки.',
  },
  offer_ready: {
    title: 'Предложение готово',
    description: 'Подбор товаров завершён, состав заявки согласован.',
    action: 'Ожидайте подготовки счёта к оплате.',
  },
  awaiting_payment: {
    title: 'Ожидаем оплату',
    description: 'Предложение готово к оплате.',
    action: 'Необходимо оплатить согласованный заказ.',
  },
  procuring: {
    title: 'Заказываем у поставщиков',
    description: 'Ожидаем поступления заказанных товаров.',
    action: 'Сейчас от вас ничего не требуется.',
  },
  ready_for_handover: {
    title: 'Готово к выдаче',
    description: 'Все согласованные товары получены от поставщиков.',
    action: 'Необходимо получить заказ.',
  },
  completed: {
    title: 'Заказ выполнен',
    description: 'Все согласованные товары выданы покупателю.',
    action: 'Дополнительных действий не требуется.',
  },
  cancelled: {
    title: 'Заявка отменена',
    description: 'Обработка заявки прекращена.',
    action: 'Дополнительных действий по поставке не требуется.',
  },
}

const info = computed(() => statusInfo[props.order.status])

const progress = computed(() =>
  calculateMatchingProgress(props.order.items),
)

const progressPercent = computed(() =>
  progress.value.totalCount === 0
    ? 0
    : progress.value.matchedCount / progress.value.totalCount * 100,
)

const requiresAction = computed(() =>
  [
    'customer_decision',
    'awaiting_payment',
    'ready_for_handover',
  ].includes(props.order.status),
)

const showProgress = computed(() =>
  [
    'sent',
    'received',
    'matching',
    'customer_decision',
  ].includes(props.order.status) &&
  props.order.paymentStatus !== 'paid',
)
</script>

<template>
  <section class="card order-status">
    <p class="status-label">Текущий статус</p>

    <h2>{{ info.title }}</h2>

    <p class="description">{{ info.description }}</p>

    <div v-if="showProgress" class="matching-progress">
      <div class="progress-heading">
        <span>Подобрано позиций</span>

        <strong>
          {{ progress.matchedCount }} из {{ progress.totalCount }}
        </strong>
      </div>

      <div
        class="progress-track"
        role="progressbar"
        aria-label="Прогресс подбора товаров"
        :aria-valuenow="progress.matchedCount"
        :aria-valuemin="0"
        :aria-valuemax="progress.totalCount"
      >
        <div
          class="progress-fill"
          :style="{ width: `${progressPercent}%` }"
        ></div>
      </div>
    </div>

    <div
      class="action-note"
      :class="{
        'action-required': requiresAction,
        'action-neutral': order.status === 'cancelled',
      }"
    >
      <strong>
        {{
          requiresAction
            ? 'Требуется ваше действие'
            : 'Действие не требуется'
        }}
      </strong>

      <p>{{ info.action }}</p>
    </div>

    <div
      v-if="order.status === 'customer_decision'"
      class="customer-actions"
    >
      <button
        class="customer-button accept-button"
        type="button"
        :disabled="!canAcceptPartial"
        @click="emit('apply-event', { type: 'accept_partial' })"
      >
        Продолжить без недоступных товаров
      </button>

      <p v-if="!canAcceptPartial" class="customer-action-note">
        Доступных товаров не осталось.
        Частичное выполнение заявки невозможно.
      </p>

      <button
        class="customer-button cancel-button"
        type="button"
        @click="emit('apply-event', { type: 'cancel_order' })"
      >
        Отменить всю заявку
      </button>
    </div>

    <OrderTimeline
      :status="order.status"
      :payment-status="order.paymentStatus"
    />
  </section>
</template>

<style scoped>
.status-label {
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.order-status h2 {
  margin-bottom: 6px;
  font-size: 22px;
  line-height: 1.3;
}

.description {
  color: var(--color-muted);
}

.matching-progress {
  margin-top: 18px;
}

.progress-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
}

.progress-track {
  height: 8px;
  margin-top: 8px;
  overflow: hidden;
  background: var(--color-border);
  border-radius: 20px;
}

.progress-fill {
  height: 100%;
  background: var(--color-accent);
  border-radius: inherit;
}

.action-note {
  margin-top: 16px;
  padding: 12px;
  border-radius: var(--radius-control);
  background: var(--color-success-bg);
  color: var(--color-success);
  font-size: 13px;
}

.action-note p {
  margin-top: 3px;
}

.action-required {
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.action-neutral {
  background: var(--color-background);
  color: var(--color-muted);
}

.customer-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.customer-button {
  width: 100%;
  min-height: 44px;
  padding: 12px 16px;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
}

.accept-button {
  background: var(--color-accent);
  color: #fff;
}

.accept-button:not(:disabled):hover {
  background: var(--color-accent-hover);
}

.accept-button:disabled {
  background: var(--color-border);
  color: var(--color-muted);
}

.cancel-button {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-danger);
}

.cancel-button:hover {
  border-color: var(--color-danger);
  background: var(--color-danger-bg);
}

.customer-action-note {
  color: var(--color-muted);
  font-size: 12px;
}
</style>

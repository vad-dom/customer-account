
<script setup lang="ts">
import { computed } from 'vue'
import type { OrderStatus, PaymentStatus } from '../domain/types'

const props = defineProps<{
  status: OrderStatus
  paymentStatus: PaymentStatus
}>()

const steps: ReadonlyArray<{
  status: OrderStatus
  label: string
}> = [
  { status: 'sent', label: 'Заявка отправлена' },
  { status: 'received', label: 'Заявка получена' },
  { status: 'matching', label: 'Подбираем товары' },
  { status: 'offer_ready', label: 'Предложение готово' },
  { status: 'awaiting_payment', label: 'Ожидаем оплату' },
  { status: 'procuring', label: 'Заказываем у поставщиков' },
  { status: 'ready_for_handover', label: 'Готово к выдаче' },
  { status: 'completed', label: 'Заказ выполнен' },
]

const activeIndex = computed(() => {
  if (
    props.status === 'customer_decision' ||
    props.status === 'cancelled'
  ) {
    return props.paymentStatus === 'paid' ? 5 : 2
  }

  return steps.findIndex((step) => step.status === props.status)
})

function getStepState(index: number) {
  if (props.status === 'completed') {
    return 'done'
  }

  if (index < activeIndex.value) {
    return 'done'
  }

  if (index === activeIndex.value) {
    if (props.status === 'cancelled') {
      return 'stopped'
    }

    if (props.status === 'customer_decision') {
      return 'paused'
    }

    return 'current'
  }

  return 'upcoming'
}

const stateLabels = {
  done: 'Пройден',
  current: 'Текущий этап',
  paused: 'Приостановлен',
  stopped: 'Прерван',
  upcoming: 'Предстоит',
}
</script>

<template>
  <div class="timeline">
    <h3>Этапы обработки</h3>

    <ol class="steps">
      <li
        v-for="(step, index) in steps"
        :key="step.status"
        :class="getStepState(index)"
        :aria-current="
          getStepState(index) === 'current' ? 'step' : undefined
        "
      >
        <span class="step-marker" aria-hidden="true">
          {{ getStepState(index) === 'done' ? '✓' : index + 1 }}
        </span>

        <div class="step-content">
          <span class="step-label">{{ step.label }}</span>

          <span class="step-note">
            {{
              status === 'cancelled' &&
              getStepState(index) === 'upcoming'
                ? 'Не будет выполнен'
                : stateLabels[getStepState(index)]
            }}
          </span>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.timeline {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--color-border);
}

.timeline h3 {
  margin-bottom: 14px;
  font-size: 15px;
}

.steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.steps li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.step-marker {
  display: grid;
  place-items: center;
  flex: 0 0 26px;
  height: 26px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
}

.step-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.step-label {
  font-size: 13px;
  overflow-wrap: anywhere;
}

.step-note {
  font-size: 11px;
  color: var(--color-muted);
}

.done .step-marker {
  background: var(--color-success-bg);
  border-color: var(--color-success-bg);
  color: var(--color-success);
}

.current .step-marker,
.paused .step-marker {
  background: var(--color-warning-bg);
  border-color: var(--color-accent);
  color: var(--color-warning);
}

.current .step-label,
.paused .step-label {
  font-weight: 700;
}

.stopped .step-marker {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.upcoming .step-label {
  color: var(--color-muted);
}

@media (min-width: 541px) {
  .steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

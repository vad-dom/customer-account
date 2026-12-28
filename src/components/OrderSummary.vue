
<script setup lang="ts">
import { computed } from 'vue'
import type { OrderState, PaymentStatus } from '../domain/types'
import {
  calculateTotalKopecks,
  isTotalPreliminary,
  formatMoney,
} from '../domain/calculations'
import { getAvailableInvoice } from '../data/invoices'

const props = defineProps<{
  order: OrderState
}>()

const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: 'Не оплачено',
  pending: 'Ожидаем оплату',
  paid: 'Оплачено',
}

const totalKopecks = computed(() =>
  calculateTotalKopecks(props.order.items),
)

const preliminary = computed(() =>
  isTotalPreliminary(props.order),
)

const invoice = computed(() =>
  getAvailableInvoice(props.order),
)

const needsSettlement = computed(() =>
  props.order.paymentStatus === 'paid' &&
  props.order.paidAmountKopecks !== null &&
  (
    props.order.status === 'cancelled' ||
    props.order.paidAmountKopecks !== totalKopecks.value
  ),
)

const invoiceMessage = computed(() => {
  switch (props.order.status) {
    case 'sent':
    case 'received':
    case 'matching':
    case 'customer_decision':
      return 'Счёт будет доступен после согласования состава заявки и подготовки к оплате.'

    case 'offer_ready':
      return 'Ожидайте подготовки счёта к оплате.'

    case 'cancelled':
      return 'Счёт недоступен: заявка отменена.'

    default:
      return 'Счёт для текущего состава заявки ещё не сформирован.'
  }
})
</script>

<template>
  <section class="card order-summary">
    <h2>Стоимость заявки</h2>

    <p class="muted amount-label">
      {{
        order.status === 'cancelled'
          ? 'Стоимость оставшихся позиций'
          : preliminary
            ? 'Предварительная сумма'
            : 'Итоговая сумма'
      }}
    </p>

    <p class="total-amount">
      {{ formatMoney(totalKopecks, order.currency) }}
    </p>

    <div v-if="preliminary" class="warning-note">
      <strong>Сумма может измениться</strong>

      <p>
        {{
          order.status === 'customer_decision'
            ? 'Окончательный состав заявки ещё не согласован.'
            : 'Подбор товаров ещё не завершён. Стоимость рассчитана по доступным предложениям.'
        }}
      </p>
    </div>

    <div class="payment-section">
      <div class="summary-row">
        <span class="muted">Статус оплаты</span>

        <strong
          :class="{ paid: order.paymentStatus === 'paid' }"
        >
          {{ paymentLabels[order.paymentStatus] }}
        </strong>
      </div>

      <div
        v-if="order.paidAmountKopecks !== null"
        class="summary-row"
      >
        <span class="muted">Оплачено ранее</span>

        <strong>
          {{
            formatMoney(
              order.paidAmountKopecks,
              order.currency,
            )
          }}
        </strong>
      </div>

      <div v-if="needsSettlement" class="warning-note">
        <strong>Необходимо урегулирование оплаты</strong>

        <p>
          {{
            order.status === 'cancelled'
              ? 'Заявка отменена после оплаты.'
              : 'Состав заявки изменился после оплаты.'
          }}
          Финансовые операции в демонстрационной версии
          не выполняются.
        </p>
      </div>
    </div>

    <div class="invoice-section">
      <h3>Счёт на оплату</h3>

      <a
        v-if="invoice"
        class="invoice-button"
        :href="invoice.url"
        :download="invoice.filename"
      >
        Скачать счёт (PDF)
      </a>

      <template v-else>
        <button
          class="invoice-button"
          type="button"
          disabled
        >
          Скачать счёт (PDF)
        </button>

        <p class="invoice-message">
          {{ invoiceMessage }}
        </p>
      </template>

      <p class="invoice-disclaimer">
        Учебный документ. Не для реальной оплаты.
      </p>
    </div>
  </section>
</template>

<style scoped>
.order-summary h2 {
  margin-bottom: 14px;
  font-size: 18px;
  line-height: 1.3;
}

.amount-label {
  font-size: 13px;
}

.total-amount {
  margin-top: 4px;
  font-size: 29px;
  font-weight: 800;
  letter-spacing: -1px;
  overflow-wrap: anywhere;
}

.warning-note {
  margin-top: 14px;
  padding: 12px;
  border: 1px solid var(--color-warning-border);
  border-radius: var(--radius-control);
  background: var(--color-warning-bg);
  color: var(--color-warning);
  font-size: 13px;
}

.warning-note p {
  margin-top: 4px;
}

.payment-section,
.invoice-section {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-size: 13px;
}

.summary-row + .summary-row {
  margin-top: 10px;
}

.paid {
  color: var(--color-success);
}

.invoice-section h3 {
  margin-bottom: 12px;
  font-size: 15px;
}

.invoice-button {
  display: block;
  width: 100%;
  padding: 12px;
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-accent);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
}

.invoice-button:hover {
  background: var(--color-accent-hover);
}

.invoice-button:disabled {
  background: var(--color-border);
  color: var(--color-muted);
}

.invoice-message {
  margin-top: 10px;
  color: var(--color-muted);
  font-size: 12px;
}

.invoice-disclaimer {
  margin-top: 12px;
  color: var(--color-muted);
  font-size: 11px;
}
</style>

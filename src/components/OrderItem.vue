
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { OrderItem, ItemStatus } from '../domain/types'
import { formatMoney } from '../domain/calculations'

const props = defineProps<{
  item: OrderItem
  currency: string
}>()

const expanded = ref(false)

const statusLabels: Record<ItemStatus, string> = {
  waiting: 'Ожидает подбора',
  pending: 'Подбираем',
  matched: 'Подобран',
  unavailable: 'Недоступен',
  ordered: 'Заказан у поставщика',
  received: 'Получен от поставщика',
  handed_over: 'Выдан покупателю',
  cancelled: 'Исключён по решению клиента',
}

const reason = computed(() => {
  switch (props.item.unavailabilityReason) {
    case 'matching_failed':
      return 'Не удалось подобрать товар'

    case 'supplier_refusal':
      return 'Отказ поставщика'

    default:
      return null
  }
})

const statusClass = computed(() => {
  switch (props.item.status) {
    case 'matched':
    case 'received':
    case 'handed_over':
      return 'success'

    case 'pending':
    case 'ordered':
      return 'warning'

    case 'unavailable':
      return 'danger'

    default:
      return 'neutral'
  }
})

const excluded = computed(() =>
  props.item.status === 'cancelled' ||
  props.item.status === 'unavailable',
)
</script>

<template>
  <article class="item" :class="{ excluded }">
    <div class="item-heading">
      <span class="item-number">
        Позиция №{{ item.id }}
      </span>

      <span class="item-status" :class="statusClass">
        {{ statusLabels[item.status] }}
      </span>
    </div>

    <div class="client-product">
      <p class="field-label">Наименование в заявке</p>

      <p
        class="product-name client-name"
        :class="{ expanded }"
      >
        {{ item.clientName }}
      </p>
    </div>

    <div v-if="item.supplierName" class="supplier-product">
      <p class="field-label">Предложение поставщика</p>

      <p
        class="product-name"
        :class="{ expanded }"
      >
        {{ item.supplierName }}
      </p>

      <p v-if="item.supplierSku" class="supplier-sku">
        Артикул: {{ item.supplierSku }}
      </p>
    </div>

    <div v-else class="missing-offer">
      Предложение поставщика отсутствует.
    </div>

    <button
      class="expand-button"
      type="button"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Свернуть названия' : 'Показать полные названия' }}
    </button>

    <div v-if="reason" class="reason-note">
      {{ reason }}
    </div>

    <dl class="item-details">
      <div>
        <dt>Количество</dt>
        <dd>{{ item.quantity }} {{ item.unit }}</dd>
      </div>

      <div>
        <dt>Цена за ед.</dt>
        <dd>
          {{ formatMoney(item.unitPriceKopecks, currency) }}
        </dd>
      </div>

      <div>
        <dt>Сумма</dt>
        <dd class="line-total">
          {{ formatMoney(item.lineTotalKopecks, currency) }}
        </dd>
      </div>
    </dl>

    <p v-if="excluded" class="excluded-note">
      Не учитывается в текущей стоимости заявки.
    </p>

    <div v-if="item.shippingEta" class="shipping">
      <span class="field-label">Срок отгрузки</span>
      <span>{{ item.shippingEta }}</span>
    </div>
  </article>
</template>

<style scoped>
.item {
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
}

.item-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.item-number {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.item-status {
  max-width: 100%;
  padding: 4px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.item-status.success {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.item-status.warning {
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.item-status.danger {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.item-status.neutral {
  background: var(--color-background);
  color: var(--color-muted);
}

.field-label {
  margin-bottom: 4px;
  color: var(--color-muted);
  font-size: 12px;
}

.product-name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 500;
}

.product-name.expanded {
  white-space: normal;
  overflow-wrap: anywhere;
}

.client-name {
  font-weight: 600;
}

.supplier-product,
.missing-offer {
  min-width: 0;
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-background);
}

.supplier-sku {
  margin-top: 5px;
  color: var(--color-muted);
  font-size: 12px;
  overflow-wrap: anywhere;
}

.missing-offer {
  background: var(--color-warning-bg);
  color: var(--color-warning);
  font-size: 13px;
}

.expand-button {
  margin-top: 4px;
  padding: 7px 0;
  border: 0;
  background: transparent;
  color: var(--color-accent-hover);
  font-size: 12px;
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.item-details {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 14px 0 0;
}

.item-details dt {
  margin-bottom: 4px;
  color: var(--color-muted);
  font-size: 12px;
}

.item-details dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.item-details .line-total {
  font-weight: 800;
}

.shipping {
  display: flex;
  flex-direction: column;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.reason-note {
  margin-top: 8px;
  padding: 10px;
  border-radius: 8px;
  background: var(--color-danger-bg);
  color: var(--color-danger);
  font-size: 13px;
}

.excluded {
  background: #fafbfc;
}

.excluded-note {
  margin-top: 10px;
  color: var(--color-muted);
  font-size: 12px;
}

@media (min-width: 541px) {
  .item {
    padding: 16px;
  }

  .shipping {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
  }

  .shipping .field-label {
    margin-bottom: 0;
  }
}
</style>

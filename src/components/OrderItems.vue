
<script setup lang="ts">
import { computed } from 'vue'
import type { OrderState } from '../domain/types'
import { calculateMatchingProgress } from '../domain/calculations'
import OrderItem from './OrderItem.vue'

const props = defineProps<{
  order: OrderState
}>()

const progress = computed(() =>
  calculateMatchingProgress(props.order.items),
)
</script>

<template>
  <section class="card order-items">
    <div class="items-heading">
      <h2>Товары в заявке</h2>

      <span class="items-count">
        Всего: {{ order.items.length }}
      </span>
    </div>

    <p
      v-if="order.status !== 'cancelled'"
      class="items-progress"
    >
      Подобрано: {{ progress.matchedCount }}
      из {{ progress.totalCount }}
    </p>

    <div class="items-list">
      <OrderItem
        v-for="item in order.items"
        :key="item.id"
        :item="item"
        :currency="order.currency"
      />
    </div>
  </section>
</template>

<style scoped>
.items-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px 12px;
}

.items-heading h2 {
  font-size: 18px;
  line-height: 1.3;
}

.items-count {
  color: var(--color-muted);
  font-size: 13px;
}

.items-progress {
  margin-top: 6px;
  color: var(--color-muted);
  font-size: 13px;
}

.items-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 16px;
}
</style>

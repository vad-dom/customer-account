
<script setup lang="ts">
import { createInitialOrder } from './data/order'
import {
  calculateTotalKopecks,
  calculateMatchingProgress,
  isTotalPreliminary,
  formatMoney,
} from './domain/calculations'

const order = createInitialOrder()

const totalKopecks = calculateTotalKopecks(order.items)
const progress = calculateMatchingProgress(order.items)
const preliminary = isTotalPreliminary(order)
</script>

<template>
  <main>
    <h1>Кабинет покупателя</h1>

    <p>Заявка №{{ order.number }}</p>

    <p>
      Подобрано: {{ progress.matchedCount }} из {{ progress.totalCount }}
    </p>

    <p>
      {{ preliminary ? 'Предварительная сумма' : 'Итоговая сумма' }}:
      {{ formatMoney(totalKopecks, order.currency) }}
    </p>
  </main>
</template>

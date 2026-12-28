
<script setup lang="ts">
import { ref } from 'vue'
import { createInitialOrder } from './data/order'
import OrderStatus from './components/OrderStatus.vue'
import OrderSummary from './components/OrderSummary.vue'
import OrderItems from './components/OrderItems.vue'
import PayerDetails from './components/PayerDetails.vue'
import DemoPanel from './components/DemoPanel.vue'
import { createScenario } from './data/scenarios'
import type { ScenarioId } from './data/scenarios'
import type { OrderEvent } from './domain/types'
import { applyOrderEvent } from './domain/transitions'

const order = ref(createInitialOrder())

const selectedScenario = ref<ScenarioId>('initial')

function selectScenario(id: ScenarioId) {
  order.value = createScenario(id)
  selectedScenario.value = id
}

function resetOrder() {
  selectScenario('initial')
}

function handleOrderEvent(event: OrderEvent) {
  order.value = applyOrderEvent(order.value, event)
}
</script>

<template>
  <header class="app-header">
    <div class="header-inner">
      <span class="brand">Кабинет покупателя</span>
      <span class="header-note">Демонстрационная версия</span>
    </div>
  </header>

  <main class="page">
    <div class="page-heading">
      <h1>Заявка №{{ order.number }}</h1>

      <p class="muted">
        {{ order.payer.name }} · Учебные данные
      </p>
    </div>

    <div class="order-layout">
      <OrderStatus
        class="status-section"
        :order="order"
        @apply-event="handleOrderEvent"
      />

      <div class="order-sidebar">
        <OrderSummary
          class="summary-section"
          :order="order"
        />

        <PayerDetails
          class="payer-section"
          :payer="order.payer"
        />
      </div>

      <OrderItems
        class="items-section"
        :order="order"
      />
    </div>

    <DemoPanel
      class="demo-section"
      :scenario="selectedScenario"
      :order="order"
      @select-scenario="selectScenario"
      @apply-event="handleOrderEvent"
      @reset="resetOrder"
    />
  </main>
</template>

<style scoped>
.app-header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.header-inner {
  max-width: var(--content-width);
  margin: 0 auto;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 16px;
}

.brand {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.header-note {
  color: var(--color-muted);
  font-size: 12px;
}

.page {
  max-width: var(--content-width);
  margin: 16px auto 40px;
  padding: 0 16px;
}

.page-heading {
  margin-bottom: 18px;
}

.page-heading h1 {
  margin-bottom: 6px;
  font-size: clamp(26px, 3.4vw, 36px);
  line-height: 1.2;
  letter-spacing: -1px;
}

.order-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'status'
    'summary'
    'items'
    'payer';
  gap: 12px;
  align-items: start;
}

.order-sidebar {
  display: contents;
}

.status-section {
  grid-area: status;
}

.summary-section {
  grid-area: summary;
}

.items-section {
  grid-area: items;
}

.payer-section {
  grid-area: payer;
}

.card h2 {
  margin-bottom: 12px;
  font-size: 18px;
  line-height: 1.3;
}

.demo-section {
  margin-top: 18px;
}

@media (min-width: 801px) {
  .header-inner {
    padding: 18px;
  }

  .brand {
    font-size: 22px;
  }

  .page {
    margin-top: 24px;
    margin-bottom: 50px;
  }

  .order-layout {
    grid-template-columns: minmax(0, 1fr) 310px;
    grid-template-areas:
      'status sidebar'
      'items sidebar';
    gap: 18px;
  }

  .order-sidebar {
    grid-area: sidebar;
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
  }
}
</style>

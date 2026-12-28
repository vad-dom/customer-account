<script setup lang="ts">
import { scenarios } from '../data/scenarios'
import type { ScenarioId } from '../data/scenarios'
import { computed, ref, watch } from 'vue'
import type { OrderState, OrderEvent } from '../domain/types'
import { getAvailableDemoEvents } from '../data/demo-events'

const props = defineProps<{
  scenario: ScenarioId
  order: OrderState
}>()

const emit = defineEmits<{
  'select-scenario': [id: ScenarioId]
  'apply-event': [event: OrderEvent]
  reset: []
}>()

function onScenarioChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const selected = scenarios.find(
    (scenario) => scenario.id === target.value,
  )

  if (selected) {
    emit('select-scenario', selected.id)
  }
}

const availableEvents = computed(() =>
  getAvailableDemoEvents(props.order),
)

const selectedEventId = ref('')

const selectedEvent = computed(() =>
  availableEvents.value.find(
    (option) => option.id === selectedEventId.value,
  ),
)

watch(
  () => props.order,
  () => {
    selectedEventId.value = ''
  },
)

function executeEvent() {
  if (!selectedEvent.value) {
    return
  }

  emit('apply-event', selectedEvent.value.event)
  selectedEventId.value = ''
}
</script>

<template>
  <section class="card demo-panel">
    <h2>Панель демонстрации</h2>

    <p class="demo-description">
      Учебные сценарии и имитация внешних событий.
      Реальные операции не выполняются.
    </p>

    <div class="demo-controls">
      <div class="control-group">
        <label for="demo-scenario">
          Готовый сценарий
        </label>

        <select
          id="demo-scenario"
          :value="scenario"
          @change="onScenarioChange"
        >
          <option
            v-for="option in scenarios"
            :key="option.id"
            :value="option.id"
          >
            {{ option.label }}
          </option>
        </select>

        <button
          class="demo-button secondary"
          type="button"
          @click="emit('reset')"
        >
          Сбросить состояние
        </button>
      </div>

      <div class="control-group">
        <label for="demo-event">
          Имитация событий
        </label>

        <select
          id="demo-event"
          v-model="selectedEventId"
          :disabled="availableEvents.length === 0"
        >
          <option value="" disabled>
            {{
              availableEvents.length
                ? 'Выберите событие'
                : 'Нет доступных событий'
            }}
          </option>

          <option
            v-for="option in availableEvents"
            :key="option.id"
            :value="option.id"
          >
            {{ option.label }}
          </option>
        </select>

        <button
          class="demo-button primary"
          type="button"
          :disabled="!selectedEvent"
          @click="executeEvent"
        >
          Выполнить событие
        </button>

        <p
          v-if="order.status === 'customer_decision'"
          class="event-note"
        >
          Для продолжения необходимо решение покупателя.
        </p>
      </div>
    </div>

    <p class="demo-note">
      Изменения хранятся только до перезагрузки страницы.
    </p>
  </section>
</template>

<style scoped>
.demo-panel {
  border-style: dashed;
  background: transparent;
  box-shadow: none;
}

.demo-panel h2 {
  margin-bottom: 8px;
  font-size: 18px;
  line-height: 1.3;
}

.demo-description {
  color: var(--color-muted);
  font-size: 13px;
}

.demo-controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.control-group label {
  font-size: 13px;
  font-weight: 600;
}

.control-group select {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
}

.demo-button {
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-size: 13px;
  font-weight: 600;
}

.demo-button.primary {
  background: var(--color-accent);
  color: #fff;
}

.demo-button.primary:not(:disabled):hover {
  background: var(--color-accent-hover);
}

.demo-button.secondary {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.demo-button.secondary:not(:disabled):hover {
  border-color: var(--color-muted);
}

.demo-button:disabled {
  border-color: var(--color-border);
  background: var(--color-border);
  color: var(--color-muted);
}

.control-group select:disabled {
  color: var(--color-muted);
  cursor: not-allowed;
}

.demo-note {
  margin-top: 16px;
  color: var(--color-muted);
  font-size: 12px;
}

.event-note {
  color: var(--color-muted);
  font-size: 12px;
}

@media (min-width: 801px) {
  .demo-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>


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

        <select id="demo-scenario" disabled>
          <option>Исходная заявка — 9 из 10</option>
        </select>

        <button
          class="demo-button secondary"
          type="button"
          disabled
        >
          Сбросить состояние
        </button>
      </div>

      <div class="control-group">
        <label for="demo-event">
          Имитация событий
        </label>

        <select id="demo-event" disabled>
          <option>Выберите событие</option>
        </select>

        <button
          class="demo-button primary"
          type="button"
          disabled
        >
          Выполнить событие
        </button>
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

@media (min-width: 801px) {
  .demo-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>


<script setup lang="ts">
import type { Payer } from '../domain/types'

defineProps<{
  payer: Payer
}>()
</script>

<template>
  <section class="card payer-details">
    <h2>Плательщик</h2>

    <p class="payer-name">
      {{ payer.name }}
    </p>

    <dl class="payer-fields">
      <div>
        <dt>ИНН</dt>
        <dd>{{ payer.inn }}</dd>
      </div>

      <div>
        <dt>КПП</dt>
        <dd>{{ payer.kpp }}</dd>
      </div>

      <div class="full-width">
        <dt>Адрес</dt>
        <dd>{{ payer.address }}</dd>
      </div>

      <div class="full-width">
        <dt>Электронная почта</dt>
        <dd>{{ payer.email }}</dd>
      </div>
    </dl>

    <p v-if="payer.isFictional" class="payer-note">
      {{ payer.note }}
    </p>
  </section>
</template>

<style scoped>
.payer-details h2 {
  margin-bottom: 14px;
  font-size: 18px;
  line-height: 1.3;
}

.payer-name {
  font-size: 15px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.payer-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 14px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

.payer-fields .full-width {
  grid-column: 1 / -1;
}

.payer-fields dt {
  margin-bottom: 4px;
  color: var(--color-muted);
  font-size: 12px;
}

.payer-fields dd {
  margin: 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.payer-note {
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: var(--radius-control);
  background: var(--color-background);
  color: var(--color-muted);
  font-size: 12px;
}
</style>

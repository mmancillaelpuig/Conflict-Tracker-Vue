<script setup lang="ts">
// Props para mostrar estadísticas
defineProps<{
  total: number
  active: number
  resolved: number
  unread: number
}>()
</script>

<template>
  <div class="stats-panel">
    <div class="stat-item">
      <span class="stat-value">{{ total }}</span>
      <span class="stat-label">Total</span>
    </div>
    <div class="stat-item stat-active">
      <span class="stat-value">{{ active }}</span>
      <span class="stat-label">Actius</span>
    </div>
    <div class="stat-item stat-resolved">
      <span class="stat-value">{{ resolved }}</span>
      <span class="stat-label">Resolts</span>
    </div>
    <div class="stat-item stat-unread">
      <span class="stat-value">{{ unread }}</span>
      <span class="stat-label">No llegits</span>
    </div>
  </div>
</template>

<style scoped>
.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.stat-item {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-heading);
}

.stat-label {
  display: block;
  font-size: 0.85rem;
  color: var(--color-text);
  opacity: 0.7;
  margin-top: 0.25rem;
}

.stat-active .stat-value {
  color: #e74c3c;
}

.stat-resolved .stat-value {
  color: #27ae60;
}

.stat-unread .stat-value {
  color: #3498db;
}
</style>

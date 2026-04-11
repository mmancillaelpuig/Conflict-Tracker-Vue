<script setup lang="ts">
// v-model para búsqueda y filtros en tiempo real
defineProps<{
  searchQuery: string
  statusFilter: string
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:statusFilter': [value: string]
}>()
</script>

<template>
  <div class="search-filter">
    <div class="search-box">
      <input
        type="text"
        :value="searchQuery"
        placeholder="Cercar conflictes..."
        @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <div class="filter-box">
      <select
        :value="statusFilter"
        @change="emit('update:statusFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="">Tots els estats</option>
        <option value="active">Actius</option>
        <option value="monitoring">En seguiment</option>
        <option value="resolved">Resolts</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.search-filter {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  min-width: 200px;
}

.search-box input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 1rem;
}

.search-box input:focus {
  outline: none;
  border-color: #3498db;
}

.filter-box select {
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 1rem;
  cursor: pointer;
}

.filter-box select:focus {
  outline: none;
  border-color: #3498db;
}
</style>

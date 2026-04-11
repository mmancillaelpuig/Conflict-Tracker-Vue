<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useConflictsStore } from '@/stores/conflicts'
import BaseCard from '@/components/BaseCard.vue'
import ConflictCard from '@/components/ConflictCard.vue'
import ConflictForm from '@/components/ConflictForm.vue'
import SearchFilter from '@/components/SearchFilter.vue'
import StatsPanel from '@/components/StatsPanel.vue'
import type { Conflict } from '@/stores/conflicts'

const store = useConflictsStore()
const router = useRouter()
const showForm = ref(false)

onMounted(() => {
  store.fetchConflicts()
})

// Handlers que usan emits de componentes hijos
function handleViewDetails(id: number) {
  router.push(`/conflicts/${id}`)
}

function handleDelete(id: number) {
  if (confirm('Estàs segur que vols eliminar aquest conflicte?')) {
    store.deleteConflict(id)
  }
}

function handleMarkAsRead(id: number) {
  store.markAsRead(id)
}

async function handleCreateConflict(data: Partial<Conflict>) {
  await store.createConflict(data as Omit<Conflict, 'id' | 'createdAt' | 'updatedAt'>)
  showForm.value = false
}
</script>

<template>
  <main class="home-view">
    <header class="page-header">
      <h1>Seguiment de Conflictes</h1>
      <button class="btn btn-primary" @click="showForm = !showForm">
        {{ showForm ? 'Tancar' : 'Nou Conflicte' }}
      </button>
    </header>

    <!-- Formulario de creación con v-if -->
    <BaseCard v-if="showForm" title="Crear Nou Conflicte">
      <ConflictForm
        @submit="handleCreateConflict"
        @cancel="showForm = false"
      />
    </BaseCard>

    <!-- Panel de estadísticas con computed properties -->
    <section class="stats-section">
      <h2>Estadístiques</h2>
      <StatsPanel
        :total="store.totalConflicts"
        :active="store.activeConflicts"
        :resolved="store.resolvedConflicts"
        :unread="store.unreadConflicts"
      />
    </section>

    <!-- Buscador y filtros con v-model -->
    <section class="filter-section">
      <SearchFilter
        v-model:search-query="store.searchQuery"
        v-model:status-filter="store.statusFilter"
      />
    </section>

    <!-- Estado de carga -->
    <div v-if="store.loading" class="loading-state">
      <p>Carregant conflictes...</p>
    </div>

    <!-- Estado de error -->
    <div v-else-if="store.error" class="error-state">
      <p>Error: {{ store.error }}</p>
      <button class="btn btn-primary" @click="store.fetchConflicts()">
        Tornar a intentar
      </button>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="store.filteredConflicts.length === 0" class="empty-state">
      <p v-if="store.searchQuery || store.statusFilter">
        No s'han trobat conflictes amb els filtres aplicats.
      </p>
      <p v-else>
        No hi ha conflictes registrats. Crea el primer!
      </p>
    </div>

    <!-- Lista de conflictes con v-for -->
    <section v-else class="conflicts-grid">
      <ConflictCard
        v-for="conflict in store.filteredConflicts"
        :key="conflict.id"
        :conflict="conflict"
        @view-details="handleViewDetails"
        @delete="handleDelete"
        @mark-as-read="handleMarkAsRead"
      />
    </section>
  </main>
</template>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: var(--color-heading);
}

.stats-section {
  margin-bottom: 2rem;
}

.stats-section h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: var(--color-heading);
}

.filter-section {
  margin-bottom: 2rem;
}

.conflicts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 3rem;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.error-state {
  color: #e74c3c;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.9;
}

.btn-primary {
  background: #3498db;
  color: white;
}
</style>

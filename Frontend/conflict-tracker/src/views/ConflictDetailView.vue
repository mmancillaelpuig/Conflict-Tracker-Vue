<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConflictsStore } from '@/stores/conflicts'
import BaseCard from '@/components/BaseCard.vue'
import ConflictForm from '@/components/ConflictForm.vue'
import type { Conflict } from '@/stores/conflicts'

const route = useRoute()
const router = useRouter()
const store = useConflictsStore()

const conflict = ref<Conflict | null>(null)
const isEditing = ref(false)

// Ruta dinámica - obtener ID desde params
const conflictId = computed(() => Number(route.params.id))

onMounted(async () => {
  conflict.value = await store.fetchConflictById(conflictId.value)
  if (conflict.value) {
    store.markAsRead(conflict.value.id)
  }
})

// Computed - Formatear fechas legibles
const formattedStartDate = computed(() => {
  if (!conflict.value) return ''
  return new Date(conflict.value.startDate).toLocaleDateString('ca-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

const formattedEndDate = computed(() => {
  if (!conflict.value?.endDate) return null
  return new Date(conflict.value.endDate).toLocaleDateString('ca-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

// Computed - Clase y texto del estado
const statusClass = computed(() => {
  if (!conflict.value) return {}
  return {
    'status-active': conflict.value.status === 'active',
    'status-resolved': conflict.value.status === 'resolved',
    'status-monitoring': conflict.value.status === 'monitoring'
  }
})

const statusText = computed(() => {
  if (!conflict.value) return ''
  const statusMap: Record<string, string> = {
    active: 'Actiu',
    resolved: 'Resolt',
    monitoring: 'En seguiment'
  }
  return statusMap[conflict.value.status] || conflict.value.status
})

// Handlers
async function handleUpdate(data: Partial<Conflict>) {
  if (conflict.value) {
    const updated = await store.updateConflict(conflict.value.id, data)
    if (updated) {
      conflict.value = updated
      isEditing.value = false
    }
  }
}

async function handleDelete() {
  if (conflict.value && confirm('Estàs segur que vols eliminar aquest conflicte?')) {
    const success = await store.deleteConflict(conflict.value.id)
    if (success) {
      router.push('/')
    }
  }
}

function goBack() {
  router.push('/')
}
</script>

<template>
  <main class="detail-view">
    <button class="btn btn-back" @click="goBack">
      &larr; Tornar a la llista
    </button>

    <!-- Estado de carga -->
    <div v-if="store.loading" class="loading-state">
      <p>Carregant detall del conflicte...</p>
    </div>

    <!-- Estado de error -->
    <div v-else-if="store.error || !conflict" class="error-state">
      <p>{{ store.error || 'Conflicte no trobat' }}</p>
      <button class="btn btn-primary" @click="goBack">
        Tornar a la llista
      </button>
    </div>

    <!-- Vista de detalle -->
    <template v-else>
      <!-- Modo edición -->
      <BaseCard v-if="isEditing" title="Editar Conflicte">
        <ConflictForm
          :conflict="conflict"
          @submit="handleUpdate"
          @cancel="isEditing = false"
        />
      </BaseCard>

      <!-- Modo visualización - información jerarquizada -->
      <article v-else class="conflict-detail">
        <header class="detail-header">
          <div class="header-content">
            <h1>{{ conflict.name }}</h1>
            <span class="status-badge" :class="statusClass">{{ statusText }}</span>
          </div>
          <div class="header-actions">
            <button class="btn btn-secondary" @click="isEditing = true">
              Editar
            </button>
            <button class="btn btn-danger" @click="handleDelete">
              Eliminar
            </button>
          </div>
        </header>

        <!-- Información principal primero -->
        <BaseCard>
          <template #header>
            <h2>Informació Principal</h2>
          </template>

          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Ubicació</span>
              <span class="info-value location">{{ conflict.location }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Data d'inici</span>
              <span class="info-value">{{ formattedStartDate }}</span>
            </div>
            <div v-if="formattedEndDate" class="info-item">
              <span class="info-label">Data de fi</span>
              <span class="info-value">{{ formattedEndDate }}</span>
            </div>
            <div v-if="conflict.casualties" class="info-item">
              <span class="info-label">Nombre de baixes</span>
              <span class="info-value casualties">{{ conflict.casualties.toLocaleString() }}</span>
            </div>
          </div>
        </BaseCard>

        <!-- Descripción detallada -->
        <BaseCard title="Descripció">
          <p class="description">{{ conflict.description }}</p>
        </BaseCard>

        <!-- Metadatos con slot footer -->
        <BaseCard>
          <template #header>
            <h2>Metadades</h2>
          </template>
          <div class="metadata">
            <p><strong>ID:</strong> {{ conflict.id }}</p>
            <p><strong>Creat:</strong> {{ new Date(conflict.createdAt).toLocaleString('ca-ES') }}</p>
            <p><strong>Actualitzat:</strong> {{ new Date(conflict.updatedAt).toLocaleString('ca-ES') }}</p>
          </div>
          <template #footer>
            <span :class="conflict.isRead ? 'read-status' : 'unread-status'">
              {{ conflict.isRead ? 'Llegit' : 'No llegit' }}
            </span>
          </template>
        </BaseCard>
      </article>
    </template>
  </main>
</template>

<style scoped>
.detail-view {
  max-width: 800px;
  margin: 0 auto;
}

.btn-back {
  background: transparent;
  border: none;
  color: var(--color-text);
  cursor: pointer;
  padding: 0.5rem 0;
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.btn-back:hover {
  text-decoration: underline;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 3rem;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.error-state {
  color: #e74c3c;
}

.conflict-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.header-content h1 {
  margin: 0;
  font-size: 1.75rem;
  color: var(--color-heading);
}

.status-badge {
  padding: 0.5rem 1rem;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-active {
  background: #e74c3c;
  color: white;
}

.status-resolved {
  background: #27ae60;
  color: white;
}

.status-monitoring {
  background: #f39c12;
  color: white;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.85rem;
  color: var(--color-text);
  opacity: 0.7;
}

.info-value {
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--color-heading);
}

.info-value.location {
  color: #3498db;
}

.info-value.casualties {
  color: #e74c3c;
}

.description {
  line-height: 1.8;
  color: var(--color-text);
}

.metadata p {
  margin: 0.5rem 0;
  font-size: 0.9rem;
}

.read-status {
  color: #27ae60;
}

.unread-status {
  color: #3498db;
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

.btn-secondary {
  background: var(--color-background-mute);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-danger {
  background: #e74c3c;
  color: white;
}
</style>

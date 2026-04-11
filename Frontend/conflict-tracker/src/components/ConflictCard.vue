<script setup lang="ts">
import type { Conflict } from '@/stores/conflicts'
import { computed } from 'vue'

// Props - Recibe datos del componente padre
const props = defineProps<{
  conflict: Conflict
}>()

// Emits - Comunica acciones al padre
const emit = defineEmits<{
  delete: [id: number]
  markAsRead: [id: number]
  viewDetails: [id: number]
}>()

// Computed - Formatear fecha legible
const formattedDate = computed(() => {
  const date = new Date(props.conflict.startDate)
  return date.toLocaleDateString('ca-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

// Computed - Clase CSS según estado
const statusClass = computed(() => {
  return {
    'status-active': props.conflict.status === 'active',
    'status-resolved': props.conflict.status === 'resolved',
    'status-monitoring': props.conflict.status === 'monitoring'
  }
})

// Computed - Texto del estado
const statusText = computed(() => {
  const statusMap: Record<string, string> = {
    active: 'Actiu',
    resolved: 'Resolt',
    monitoring: 'En seguiment'
  }
  return statusMap[props.conflict.status] || props.conflict.status
})
</script>

<template>
  <div class="conflict-card" :class="{ unread: !conflict.isRead }">
    <div class="card-header">
      <h3 class="conflict-name">{{ conflict.name }}</h3>
      <span class="status-badge" :class="statusClass">{{ statusText }}</span>
    </div>

    <div class="card-body">
      <p class="location">{{ conflict.location }}</p>
      <p class="description">{{ conflict.description }}</p>
      <p class="date">Inici: {{ formattedDate }}</p>
      <p v-if="conflict.casualties" class="casualties">
        Baixos: {{ conflict.casualties.toLocaleString() }}
      </p>
    </div>

    <div class="card-actions">
      <button class="btn btn-primary" @click="emit('viewDetails', conflict.id)">
        Veure Detall
      </button>
      <button
        v-if="!conflict.isRead"
        class="btn btn-secondary"
        @click="emit('markAsRead', conflict.id)"
      >
        Marcar com llegit
      </button>
      <button class="btn btn-danger" @click="emit('delete', conflict.id)">
        Eliminar
      </button>
    </div>
  </div>
</template>

<style scoped>
.conflict-card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

.conflict-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.conflict-card.unread {
  border-left: 4px solid #3498db;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
  gap: 0.5rem;
}

.conflict-name {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-heading);
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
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

.card-body {
  margin-bottom: 1rem;
}

.location {
  font-weight: 500;
  color: var(--color-text);
  margin-bottom: 0.5rem;
}

.description {
  color: var(--color-text);
  opacity: 0.8;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.date {
  font-size: 0.85rem;
  color: var(--color-text);
  opacity: 0.7;
}

.casualties {
  font-size: 0.85rem;
  color: #e74c3c;
  font-weight: 500;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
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

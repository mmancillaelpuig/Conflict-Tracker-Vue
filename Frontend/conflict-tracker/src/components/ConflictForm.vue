<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { Conflict } from '@/stores/conflicts'

// Props - Para edición de conflicto existente
const props = defineProps<{
  conflict?: Conflict
}>()

// Emits - Comunicar submit y cancel al padre
const emit = defineEmits<{
  submit: [data: Partial<Conflict>]
  cancel: []
}>()

// Estado del formulario con v-model
const formData = reactive({
  name: props.conflict?.name || '',
  description: props.conflict?.description || '',
  location: props.conflict?.location || '',
  status: props.conflict?.status || 'active',
  startDate: props.conflict?.startDate || new Date().toISOString().split('T')[0],
  endDate: props.conflict?.endDate || '',
  casualties: props.conflict?.casualties || 0,
  isRead: props.conflict?.isRead || false
})

const isSubmitting = ref(false)

function handleSubmit() {
  isSubmitting.value = true
  emit('submit', { ...formData })
  isSubmitting.value = false
}
</script>

<template>
  <form class="conflict-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="name">Nom del Conflicte *</label>
      <input
        id="name"
        v-model="formData.name"
        type="text"
        required
        placeholder="Ex: Conflicte de Siria"
      />
    </div>

    <div class="form-group">
      <label for="location">Ubicació *</label>
      <input
        id="location"
        v-model="formData.location"
        type="text"
        required
        placeholder="Ex: Orient Mitjà"
      />
    </div>

    <div class="form-group">
      <label for="description">Descripció *</label>
      <textarea
        id="description"
        v-model="formData.description"
        required
        rows="4"
        placeholder="Descripció detallada del conflicte..."
      ></textarea>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="status">Estat</label>
        <select id="status" v-model="formData.status">
          <option value="active">Actiu</option>
          <option value="monitoring">En seguiment</option>
          <option value="resolved">Resolt</option>
        </select>
      </div>

      <div class="form-group">
        <label for="startDate">Data d'inici *</label>
        <input
          id="startDate"
          v-model="formData.startDate"
          type="date"
          required
        />
      </div>

      <div class="form-group">
        <label for="endDate">Data de fi</label>
        <input
          id="endDate"
          v-model="formData.endDate"
          type="date"
        />
      </div>
    </div>

    <div class="form-group">
      <label for="casualties">Nombre de baixes</label>
      <input
        id="casualties"
        v-model.number="formData.casualties"
        type="number"
        min="0"
        placeholder="0"
      />
    </div>

    <div class="form-actions">
      <button type="button" class="btn btn-secondary" @click="emit('cancel')">
        Cancel·lar
      </button>
      <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
        {{ conflict ? 'Actualitzar' : 'Crear' }} Conflicte
      </button>
    </div>
  </form>
</template>

<style scoped>
.conflict-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: var(--color-heading);
}

.form-group input,
.form-group textarea,
.form-group select {
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #3498db;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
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

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
</style>

import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export interface Conflict {
  id: number
  name: string
  description: string
  location: string
  status: 'active' | 'resolved' | 'monitoring'
  startDate: string
  endDate?: string
  casualties?: number
  isRead: boolean
  createdAt: string
  updatedAt: string
}

const API_URL = 'http://localhost:8080/api/v1/conflicts'

export const useConflictsStore = defineStore('conflicts', () => {
  // State
  const conflicts = ref<Conflict[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')
  const statusFilter = ref<string>('')

  // Computed Properties - Filtros y estadísticas
  const filteredConflicts = computed(() => {
    let result = conflicts.value

    // Filtro por búsqueda
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.location.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query)
      )
    }

    // Filtro por estado
    if (statusFilter.value) {
      result = result.filter((c) => c.status === statusFilter.value)
    }

    return result
  })

  const totalConflicts = computed(() => conflicts.value.length)
  const activeConflicts = computed(() => conflicts.value.filter((c) => c.status === 'active').length)
  const resolvedConflicts = computed(() => conflicts.value.filter((c) => c.status === 'resolved').length)
  const unreadConflicts = computed(() => conflicts.value.filter((c) => !c.isRead).length)

  // Actions
  async function fetchConflicts() {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Error al cargar conflictos')
      conflicts.value = await response.json()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error desconocido'
    } finally {
      loading.value = false
    }
  }

  async function fetchConflictById(id: number): Promise<Conflict | null> {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`${API_URL}/${id}`)
      if (!response.ok) throw new Error('Conflicto no encontrado')
      return await response.json()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error desconocido'
      return null
    } finally {
      loading.value = false
    }
  }

  async function createConflict(conflict: Omit<Conflict, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(conflict)
      })
      if (!response.ok) throw new Error('Error al crear conflicto')
      const newConflict = await response.json()
      conflicts.value.push(newConflict)
      return newConflict
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error desconocido'
      return null
    } finally {
      loading.value = false
    }
  }

  async function updateConflict(id: number, updates: Partial<Conflict>) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      if (!response.ok) throw new Error('Error al actualizar conflicto')
      const updatedConflict = await response.json()
      const index = conflicts.value.findIndex((c) => c.id === id)
      if (index !== -1) {
        conflicts.value[index] = updatedConflict
      }
      return updatedConflict
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error desconocido'
      return null
    } finally {
      loading.value = false
    }
  }

  async function deleteConflict(id: number) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Error al eliminar conflicto')
      conflicts.value = conflicts.value.filter((c) => c.id !== id)
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error desconocido'
      return false
    } finally {
      loading.value = false
    }
  }

  function markAsRead(id: number) {
    const conflict = conflicts.value.find((c) => c.id === id)
    if (conflict) {
      conflict.isRead = true
    }
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  function setStatusFilter(status: string) {
    statusFilter.value = status
  }

  return {
    // State
    conflicts,
    loading,
    error,
    searchQuery,
    statusFilter,
    // Computed
    filteredConflicts,
    totalConflicts,
    activeConflicts,
    resolvedConflicts,
    unreadConflicts,
    // Actions
    fetchConflicts,
    fetchConflictById,
    createConflict,
    updateConflict,
    deleteConflict,
    markAsRead,
    setSearchQuery,
    setStatusFilter
  }
})

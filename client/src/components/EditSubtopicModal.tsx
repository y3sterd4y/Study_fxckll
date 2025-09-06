import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { subtopicsApi, Subtopic } from '../lib/api'

interface EditSubtopicModalProps {
  subtopic: Subtopic
  onClose: () => void
  onSuccess: () => void
}

const EditSubtopicModal = ({ subtopic, onClose, onSuccess }: EditSubtopicModalProps) => {
  const [formData, setFormData] = useState({
    title: subtopic.title,
    description: subtopic.description || '',
    order_index: subtopic.order_index
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim()) {
      toast.error('El título del subtema es requerido')
      return
    }

    try {
      setLoading(true)
      const response = await subtopicsApi.update(subtopic.id, {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        order_index: formData.order_index
      })

      if (response.data.success) {
        toast.success('Subtema actualizado exitosamente')
        onSuccess()
      }
    } catch (error: any) {
      console.error('Error actualizando subtema:', error)
      const errorMessage = error.response?.data?.error || 'Error al actualizar el subtema'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Editar Subtema
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Título del Subtema *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className="input"
                placeholder="Ej: Definición y Propiedades de las Derivadas"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="textarea"
                rows={3}
                placeholder="Descripción opcional del subtema..."
              />
            </div>

            <div>
              <label htmlFor="order_index" className="block text-sm font-medium text-gray-700 mb-1">
                Orden
              </label>
              <input
                type="number"
                id="order_index"
                value={formData.order_index}
                onChange={(e) => handleChange('order_index', parseInt(e.target.value) || 0)}
                className="input"
                min="0"
                placeholder="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                Los subtemas se ordenarán según este número (menor = primero)
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner h-4 w-4 mr-2" />
                    Actualizando...
                  </>
                ) : (
                  'Actualizar Subtema'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditSubtopicModal


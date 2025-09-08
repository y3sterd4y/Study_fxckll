import { useState } from 'react'
import { X, Palette } from 'lucide-react'
import toast from 'react-hot-toast'
import { subjectsApi } from '../lib/api'

interface CreateSubjectModalProps {
  onClose: () => void
  onSuccess: () => void
}

const colors = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#84CC16', // Lime
  '#F97316', // Orange
  '#EC4899', // Pink
  '#6B7280', // Gray
]

const CreateSubjectModal = ({ onClose, onSuccess }: CreateSubjectModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: colors[0]
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('El nombre de la materia es requerido')
      return
    }

    try {
      setLoading(true)
      const response = await subjectsApi.create({
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        color: formData.color
      })

      if (response.data.success) {
        toast.success('Materia creada exitosamente')
        onSuccess()
      }
    } catch (error: any) {
      console.error('Error creando materia:', error)
      const errorMessage = error.response?.data?.error || 'Error al crear la materia'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-neutral-900/80" onClick={onClose} />

        <div className="relative bg-neutral-800 rounded-lg shadow-xl max-w-md w-full border border-neutral-700">
          <div className="flex items-center justify-between p-6 border-b border-neutral-700">
            <h3 className="text-lg font-semibold text-neutral-100">
              Crear Nueva Materia
            </h3>
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-neutral-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-neutral-300 mb-1">
                Nombre de la Materia *
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="input"
                placeholder="Ej: Matemáticas Avanzadas"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-neutral-300 mb-1">
                Descripción
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="textarea"
                rows={3}
                placeholder="Descripción opcional de la materia..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Color de la Materia
              </label>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleChange('color', color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.color === color
                        ? 'border-neutral-400 scale-110'
                        : 'border-neutral-600 hover:border-neutral-500'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center text-sm text-neutral-400">
                <Palette className="h-4 w-4 mr-1" />
                <span>Color seleccionado: {formData.color}</span>
              </div>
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
                    Creando...
                  </>
                ) : (
                  'Crear Materia'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateSubjectModal


import { useState } from 'react'
import { X, Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { importApi } from '../lib/api'

interface ImportTemarioModalProps {
  subjectId: number
  onClose: () => void
  onSuccess: () => void
}

const ImportTemarioModal = ({ subjectId, onClose, onSuccess }: ImportTemarioModalProps) => {
  const [temarioText, setTemarioText] = useState('')
  const [loading, setLoading] = useState(false)
  const [validationResult, setValidationResult] = useState<any>(null)
  const [step, setStep] = useState<'input' | 'validation' | 'import'>('input')

  const handleValidate = async () => {
    if (!temarioText.trim()) {
      toast.error('Por favor, ingresa el temario')
      return
    }

    try {
      setLoading(true)
      const response = await importApi.validateTemario({ temario_text: temarioText })
      
      if (response.data.success) {
        setValidationResult(response.data.data)
        setStep('validation')
        
        if (response.data.data.valid) {
          toast.success('Temario válido')
        } else {
          toast.error('Temario tiene errores')
        }
      }
    } catch (error: any) {
      console.error('Error validando temario:', error)
      const errorMessage = error.response?.data?.error || 'Error al validar el temario'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!validationResult?.valid) {
      toast.error('El temario debe ser válido antes de importar')
      return
    }

    try {
      setLoading(true)
      const response = await importApi.importTemario({ 
        subject_id: subjectId, 
        temario_text: temarioText 
      })
      
      if (response.data.success) {
        toast.success('Temario importado exitosamente')
        onSuccess()
        onClose()
      }
    } catch (error: any) {
      console.error('Error importando temario:', error)
      const errorMessage = error.response?.data?.error || 'Error al importar el temario'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    setStep('input')
    setValidationResult(null)
  }

  const exampleTemario = `1. Introducción
1.1 Estadística. Definición: Concepto general de estadística
1.2 Estadística. Definición: Historia y evolución de la estadística
1.3 Estadística. Definición: Importancia en la toma de decisiones
2. Probabilidad
2.1 Noción de probabilidad: Experimentos Determinísticos
2.2 Noción de probabilidad: Experimentos No determinísticos
2.3 Noción de probabilidad: Espacios muestrales`

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Upload className="h-6 w-6 text-primary-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Importar Temario
                </h3>
                <p className="text-sm text-gray-500">
                  Importa un temario completo desde texto
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden flex">
            {/* Input Step */}
            {step === 'input' && (
              <div className="flex-1 p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temario (formato texto)
                  </label>
                  <textarea
                    value={temarioText}
                    onChange={(e) => setTemarioText(e.target.value)}
                    className="textarea h-96"
                    placeholder="Pega aquí tu temario en formato texto..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    El formato debe ser: 1. Tema, 1.1 Subtema, 1.1.1 Sub-subtema
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Ejemplo de formato:</h4>
                  <pre className="text-xs text-blue-800 whitespace-pre-wrap">{exampleTemario}</pre>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={onClose}
                    className="btn-secondary"
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleValidate}
                    className="btn-primary"
                    disabled={loading || !temarioText.trim()}
                  >
                    {loading ? (
                      <>
                        <div className="loading-spinner h-4 w-4 mr-2" />
                        Validando...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Validar Temario
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Validation Step */}
            {step === 'validation' && validationResult && (
              <div className="flex-1 p-6 space-y-4">
                <div className="flex items-center space-x-3">
                  {validationResult.valid ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <AlertCircle className="h-6 w-6 text-red-600" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900">
                    {validationResult.valid ? 'Temario Válido' : 'Temario con Errores'}
                  </h3>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {validationResult.statistics.totalTopics}
                    </div>
                    <div className="text-sm text-blue-800">Temas</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {validationResult.statistics.totalSubtopics}
                    </div>
                    <div className="text-sm text-green-800">Subtemas</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {validationResult.statistics.totalSubSubtopics}
                    </div>
                    <div className="text-sm text-purple-800">Sub-subtemas</div>
                  </div>
                </div>

                {/* Errors */}
                {!validationResult.valid && validationResult.errors.length > 0 && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-red-900 mb-2">Errores encontrados:</h4>
                    <ul className="text-sm text-red-800 space-y-1">
                      {validationResult.errors.map((error: string, index: number) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="text-red-600 mt-0.5">•</span>
                          <span>{error}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Preview */}
                {validationResult.valid && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Vista previa:</h4>
                    <div className="text-sm text-gray-700 max-h-40 overflow-y-auto">
                      {validationResult.preview.topics.slice(0, 2).map((topic: any) => (
                        <div key={topic.number} className="mb-2">
                          <div className="font-medium">{topic.number}. {topic.title}</div>
                          {topic.subtopics.slice(0, 2).map((subtopic: any) => (
                            <div key={subtopic.number} className="ml-4 text-gray-600">
                              <div className="font-medium">{subtopic.number} {subtopic.title}</div>
                              {subtopic.sub_subtopics.slice(0, 2).map((subSubtopic: any) => (
                                <div key={subSubtopic.number} className="ml-4 text-gray-500">
                                  {subSubtopic.number} {subSubtopic.title}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleBack}
                    className="btn-secondary"
                    disabled={loading}
                  >
                    Volver
                  </button>
                  {validationResult.valid && (
                    <button
                      onClick={handleImport}
                      className="btn-primary"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <div className="loading-spinner h-4 w-4 mr-2" />
                          Importando...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Importar Temario
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImportTemarioModal


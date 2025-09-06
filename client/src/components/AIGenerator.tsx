import { useState } from 'react'
import { X, Brain, Wand2, RefreshCw, Save, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { aiApi, contentApi, SubSubtopic } from '../lib/api'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface AIGeneratorProps {
  subSubtopic: SubSubtopic
  onClose: () => void
  onContentGenerated: () => void
}

const improvementTypes = [
  { value: 'expand', label: 'Expandir', description: 'Agregar más detalles y explicaciones' },
  { value: 'simplify', label: 'Simplificar', description: 'Hacer el contenido más fácil de entender' },
  { value: 'add_examples', label: 'Agregar Ejemplos', description: 'Incluir ejemplos prácticos y casos de uso' },
  { value: 'add_exercises', label: 'Agregar Ejercicios', description: 'Incluir ejercicios y actividades de práctica' },
]

const AIGenerator = ({ subSubtopic, onClose, onContentGenerated }: AIGeneratorProps) => {
  const [prompt, setPrompt] = useState('')
  const [language, setLanguage] = useState('es')
  const [generatedContent, setGeneratedContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('preview')
  const [improvementType, setImprovementType] = useState<string>('')
  const [currentContent, setCurrentContent] = useState('')

  const handleGenerate = async () => {
    try {
      setLoading(true)
      const response = await aiApi.generateContent({
        sub_subtopic_id: subSubtopic.id,
        prompt: prompt.trim() || undefined,
        language: language
      })

      if (response.data.success) {
        setGeneratedContent(response.data.data.content)
        setCurrentContent(response.data.data.content)
        toast.success('Contenido generado exitosamente')
      }
    } catch (error: any) {
      console.error('Error generando contenido:', error)
      const errorMessage = error.response?.data?.error || 'Error al generar contenido con IA'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleImprove = async () => {
    if (!improvementType || !currentContent.trim()) {
      toast.error('Selecciona un tipo de mejora y asegúrate de tener contenido')
      return
    }

    try {
      setLoading(true)
      const response = await aiApi.improveContent({
        sub_subtopic_id: subSubtopic.id,
        current_content: currentContent,
        improvement_type: improvementType as any,
        language: language
      })

      if (response.data.success) {
        setGeneratedContent(response.data.data.content)
        setCurrentContent(response.data.data.content)
        toast.success('Contenido mejorado exitosamente')
      }
    } catch (error: any) {
      console.error('Error mejorando contenido:', error)
      const errorMessage = error.response?.data?.error || 'Error al mejorar el contenido con IA'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveContent = async () => {
    if (!generatedContent.trim()) {
      toast.error('No hay contenido para guardar')
      return
    }

    try {
      setLoading(true)
      const response = await contentApi.saveTemporary({
        sub_subtopic_id: subSubtopic.id,
        content: generatedContent
      })

      if (response.data.success) {
        toast.success('Contenido guardado temporalmente')
        onContentGenerated()
        onClose()
      }
    } catch (error) {
      console.error('Error guardando contenido:', error)
      toast.error('Error al guardar el contenido')
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerate = () => {
    setGeneratedContent('')
    setCurrentContent('')
    setImprovementType('')
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Brain className="h-6 w-6 text-primary-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Generador de Contenido con IA
                </h3>
                <p className="text-sm text-gray-500">
                  {subSubtopic.title}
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
            {/* Left Panel - Controls */}
            <div className="w-80 border-r border-gray-200 p-6 overflow-y-auto">
              <div className="space-y-6">
                {/* Language Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Idioma
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="input"
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </div>

                {/* Custom Prompt */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prompt Personalizado (Opcional)
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="textarea"
                    rows={4}
                    placeholder="Describe qué tipo de contenido quieres generar o qué aspectos específicos quieres que cubra..."
                  />
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full btn-primary"
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner h-4 w-4 mr-2" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Generar Contenido
                    </>
                  )}
                </button>

                {/* Improvement Section */}
                {generatedContent && (
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Mejorar Contenido
                    </h4>
                    
                    <div className="space-y-3">
                      {improvementTypes.map((type) => (
                        <label key={type.value} className="flex items-start space-x-3">
                          <input
                            type="radio"
                            name="improvement"
                            value={type.value}
                            checked={improvementType === type.value}
                            onChange={(e) => setImprovementType(e.target.value)}
                            className="mt-1"
                          />
                          <div>
                            <div className="text-sm font-medium text-gray-700">
                              {type.label}
                            </div>
                            <div className="text-xs text-gray-500">
                              {type.description}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>

                    <button
                      onClick={handleImprove}
                      disabled={loading || !improvementType}
                      className="w-full btn-secondary mt-4"
                    >
                      {loading ? (
                        <>
                          <div className="loading-spinner h-4 w-4 mr-2" />
                          Mejorando...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          Mejorar
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleRegenerate}
                      className="w-full btn-secondary mt-2"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Regenerar
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel - Content Preview */}
            <div className="flex-1 flex flex-col">
              {/* Content Toolbar */}
              <div className="border-b border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewMode('preview')}
                      className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                        viewMode === 'preview'
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <Eye className="h-4 w-4 mr-1 inline" />
                      Vista Previa
                    </button>
                  </div>

                  {generatedContent && (
                    <button
                      onClick={handleSaveContent}
                      disabled={loading}
                      className="btn-primary"
                    >
                      {loading ? (
                        <>
                          <div className="loading-spinner h-4 w-4 mr-2" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Guardar Contenido
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto p-6">
                {generatedContent ? (
                  <div className="markdown-content">
                    <ReactMarkdown
                      components={{
                        code({ node, inline, className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || '')
                          return !inline && match ? (
                            <SyntaxHighlighter
                              style={tomorrow}
                              language={match[1]}
                              PreTag="div"
                              {...props}
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          ) : (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          )
                        },
                      }}
                    >
                      {generatedContent}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Brain className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      Genera contenido con IA
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Usa el panel izquierdo para generar contenido educativo para este subtema.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIGenerator

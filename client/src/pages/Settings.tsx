import { useState, useEffect } from 'react'
import { Save, Brain, Key, Settings as SettingsIcon, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { aiApi, AIConfig } from '../lib/api'

const Settings = () => {
  const [config, setConfig] = useState<AIConfig>({
    api_key: '',
    model: 'gpt-3.5-turbo',
    max_tokens: 2000,
    temperature: 0.7
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      setLoading(true)
      const response = await aiApi.getConfig()
      if (response.data.success && response.data.data) {
        setConfig(response.data.data)
      }
    } catch (error) {
      console.error('Error cargando configuración:', error)
      toast.error('Error al cargar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!config.api_key.trim()) {
      toast.error('La API key es requerida')
      return
    }

    try {
      setSaving(true)
      const response = await aiApi.saveConfig(config)
      if (response.data.success) {
        toast.success('Configuración guardada exitosamente')
      }
    } catch (error) {
      console.error('Error guardando configuración:', error)
      toast.error('Error al guardar la configuración')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof AIConfig, value: string | number) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner h-8 w-8"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-600">Configura la integración con IA y otras opciones de la plataforma</p>
      </div>

      {/* AI Configuration */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <Brain className="h-6 w-6 text-primary-600" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Configuración de IA</h2>
              <p className="text-sm text-gray-500">Configura tu API key de OpenAI para generar contenido</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-body space-y-6">
          {/* API Key */}
          <div>
            <label htmlFor="api_key" className="block text-sm font-medium text-gray-700 mb-2">
              <Key className="h-4 w-4 inline mr-1" />
              API Key de OpenAI *
            </label>
            <input
              type="password"
              id="api_key"
              value={config.api_key}
              onChange={(e) => handleChange('api_key', e.target.value)}
              className="input"
              placeholder="sk-..."
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Tu API key se almacena de forma segura y solo se usa para generar contenido.
            </p>
          </div>

          {/* Model Selection */}
          <div>
            <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-2">
              Modelo de IA
            </label>
            <select
              id="model"
              value={config.model}
              onChange={(e) => handleChange('model', e.target.value)}
              className="input"
            >
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Más rápido, más económico)</option>
              <option value="gpt-4">GPT-4 (Más inteligente, más costoso)</option>
              <option value="gpt-4-turbo-preview">GPT-4 Turbo (Balanceado)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              El modelo determina la calidad y velocidad de generación de contenido.
            </p>
          </div>

          {/* Max Tokens */}
          <div>
            <label htmlFor="max_tokens" className="block text-sm font-medium text-gray-700 mb-2">
              Máximo de Tokens
            </label>
            <input
              type="number"
              id="max_tokens"
              value={config.max_tokens}
              onChange={(e) => handleChange('max_tokens', parseInt(e.target.value) || 2000)}
              className="input"
              min="100"
              max="4000"
              step="100"
            />
            <p className="text-xs text-gray-500 mt-1">
              Controla la longitud máxima del contenido generado (100-4000 tokens).
            </p>
          </div>

          {/* Temperature */}
          <div>
            <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-2">
              Temperatura (Creatividad)
            </label>
            <input
              type="range"
              id="temperature"
              value={config.temperature}
              onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
              className="w-full"
              min="0"
              max="2"
              step="0.1"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Más preciso (0.0)</span>
              <span className="font-medium">{config.temperature}</span>
              <span>Más creativo (2.0)</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Valores bajos = más consistente, valores altos = más creativo.
            </p>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="loading-spinner h-4 w-4 mr-2" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Information Card */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">Información Importante</h3>
              <div className="mt-2 text-sm text-gray-600 space-y-2">
                <p>
                  • Tu API key se almacena de forma segura en la base de datos local
                </p>
                <p>
                  • El uso de la API de OpenAI genera costos según tu plan
                </p>
                <p>
                  • Puedes obtener tu API key en{' '}
                  <a 
                    href="https://platform.openai.com/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 underline"
                  >
                    platform.openai.com
                  </a>
                </p>
                <p>
                  • El contenido generado se guarda temporalmente hasta que lo confirmes
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Info */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <SettingsIcon className="h-6 w-6 text-gray-600" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Información de la Plataforma</h2>
              <p className="text-sm text-gray-500">Detalles sobre StudyAI</p>
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Versión:</span>
              <span className="ml-2 text-gray-600">1.0.0</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Base de datos:</span>
              <span className="ml-2 text-gray-600">SQLite</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Frontend:</span>
              <span className="ml-2 text-gray-600">React + TypeScript</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Backend:</span>
              <span className="ml-2 text-gray-600">Node.js + Express</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings


import { useState, useEffect } from 'react'
import { Save, Brain, Key, Settings as SettingsIcon, AlertCircle, Server } from 'lucide-react'
import toast from 'react-hot-toast'
import { aiApi } from '../lib/api'
import type { AIConfig } from '../types'

const modelOptions = {
  google: [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
    { id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash-Lite' },
    { id: 'gemini-1.5-pro-latest', name: 'Gemini 1.5 Pro Latest (Más potente)' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Potente)' },
    { id: 'gemini-1.5-flash-latest', name: 'Gemini 1.5 Flash Latest (Rápido)' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Eficiente)' },
    { id: 'gemini-1.5-flash-8b-latest', name: 'Gemini 1.5 Flash 8B Latest (Muy rápido)' },
    { id: 'gemini-1.5-flash-8b', name: 'Gemini 1.5 Flash 8B (Ultra eficiente)' },
    { id: 'gemini-pro', name: 'Gemini 1.0 Pro (Balanceado)' },
    { id: 'gemini-pro-vision', name: 'Gemini Pro Vision (Con imágenes)' },
  ],
  openrouter: [], // OpenRouter permite cualquier modelo, se ingresa manualmente
}

const Settings = () => {
  const [config, setConfig] = useState<AIConfig>({
    provider: 'google',
    api_key: '',
    model: 'gemini-1.5-pro-latest',
    max_tokens: 4096,
    temperature: 0.7,
    base_url: ''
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
      console.log('Respuesta de configuración cargada:', response.data)
      if (response.data.success && response.data.data) {
        console.log('Configuración encontrada:', response.data.data)
        setConfig(prev => ({ ...prev, ...response.data.data }))
      } else {
        // If no config exists in database, use default values
        console.log('No se encontró configuración de IA, usando valores por defecto')
        setConfig(prev => ({
          ...prev,
          provider: 'google',
          api_key: '',
          model: 'gemini-1.5-pro-latest',
          max_tokens: 4096,
          temperature: 0.7,
          base_url: ''
        }))
      }
    } catch (error: any) {
      console.error('Error cargando configuración:', error)
      // Even on error, set default values so the form works
      setConfig(prev => ({
        ...prev,
        provider: 'google',
        api_key: '',
        model: 'gemini-1.5-pro-latest',
        max_tokens: 4096,
        temperature: 0.7,
        base_url: ''
      }))
      toast.error('Error al cargar la configuración, usando valores por defecto')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!config.api_key?.trim()) {
      toast.error('La API key es requerida')
      return
    }
    
    if (config.provider === 'openrouter' && !config.base_url?.trim()) {
      toast.error('La URL Base es requerida para OpenRouter')
      return
    }

    try {
      setSaving(true)
      
      // FIX: Create a clean payload, converting any null/undefined values to valid defaults before sending.
      // This ensures we always send a valid object that matches the strict backend validation.
      const configToSave = {
        provider: config.provider,
        api_key: config.api_key || '',
        model: config.model || 'gemini-1.5-pro-latest',
        max_tokens: config.max_tokens || 4096,
        temperature: config.temperature || 0.7,
        base_url: (config.provider === 'openrouter' ? config.base_url : '') || ''
      };

      const saveResponse = await aiApi.saveConfig(configToSave)
      console.log('Configuración guardada:', saveResponse.data)
      toast.success('Configuración guardada exitosamente')

    } catch (error) {
      console.error('Error guardando configuración:', error)
      toast.error('Error al guardar la configuración')
    } finally {
      setSaving(false)
    }
  }

  const handleProviderChange = (newProvider: AIConfig['provider']) => {
    const defaultModel = modelOptions[newProvider as keyof typeof modelOptions][0]?.id || '';
    setConfig(prev => ({
      ...prev,
      provider: newProvider,
      model: defaultModel
    }))
  }

  const renderProviderHelpText = () => {
    switch (config.provider) {
      case 'google':
        return "Usa un modelo de Google Gemini. Pega tu clave de API de Google AI Studio.";
      case 'openrouter':
        return "Usa OpenRouter para acceder a una variedad de modelos. Pega tu clave de OpenRouter.";
      default:
        return "Pega tu clave de API para generar contenido.";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner h-8 w-8"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-neutral-100">Configuración</h1>
        <p className="text-neutral-400">Configura la integración con IA y otras opciones de la plataforma</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <Brain className="h-6 w-6 text-primary-500" />
            <div>
              <h2 className="text-lg font-semibold text-neutral-100">Configuración de IA</h2>
              <p className="text-sm text-neutral-400">Elige tu proveedor de IA y configura tus credenciales</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-body space-y-6">
          {/* Proveedor de IA */}
          <div>
            <label htmlFor="provider" className="block text-sm font-medium text-neutral-300 mb-2">Proveedor de IA</label>
            <select
              id="provider"
              value={config.provider}
              onChange={(e) => handleProviderChange(e.target.value as AIConfig['provider'])}
              className="input"
            >
              <option value="google">Google</option>
              <option value="openrouter">OpenRouter</option>
            </select>
            <p className="text-xs text-neutral-400 mt-1">{renderProviderHelpText()}</p>
          </div>

          {/* API Key */}
          <div>
            <label htmlFor="api_key" className="block text-sm font-medium text-neutral-300 mb-2">
              <Key className="h-4 w-4 inline mr-1" />
              API Key *
            </label>
            <input
              type="password"
              id="api_key"
              value={config.api_key || ''}
              onChange={(e) => setConfig(p => ({...p, api_key: e.target.value}))}
              className="input"
              placeholder="Pega tu API key aquí"
              required
            />
          </div>

          {/* Base URL (solo para OpenRouter) */}
          {config.provider === 'openrouter' && (
            <div>
              <label htmlFor="base_url" className="block text-sm font-medium text-neutral-300 mb-2">
                <Server className="h-4 w-4 inline mr-1" />
                URL Base (Endpoint) *
              </label>
              <input
                type="url"
                id="base_url"
                value={config.base_url || ''}
                onChange={(e) => setConfig(p => ({...p, base_url: e.target.value}))}
                className="input"
                placeholder="Ej: https://openrouter.ai/api/v1"
                required
              />
              <p className="text-xs text-neutral-400 mt-1">La URL del API de OpenRouter.</p>
            </div>
          )}

          {/* Model Selection */}
          <div>
            <label htmlFor="model" className="block text-sm font-medium text-neutral-300 mb-2">Modelo de IA</label>
            {config.provider === 'openrouter' ? (
               <input
                type="text"
                id="model"
                value={config.model || ''}
                onChange={(e) => setConfig(p => ({...p, model: e.target.value}))}
                className="input"
                placeholder="Ej: google/gemini-pro"
              />
            ) : (
              <select id="model" value={config.model || ''} onChange={(e) => setConfig(p => ({...p, model: e.target.value}))} className="input">
                {(modelOptions[config.provider as keyof typeof modelOptions] || []).map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            )}
            <p className="text-xs text-neutral-400 mt-1">
              {config.provider === 'openrouter' ?
                'Especifica el nombre del modelo (ej. google/gemini-pro).' :
                'Elige un modelo para la generación de contenido.'
              }
            </p>
          </div>

          {/* Max Tokens y Temperatura (grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="max_tokens" className="block text-sm font-medium text-neutral-300 mb-2">Máximo de Tokens</label>
              <input
                type="number"
                id="max_tokens"
                value={config.max_tokens || 4096} // Default value for display
                onChange={(e) => setConfig(p => ({...p, max_tokens: parseInt(e.target.value) || 4096}))}
                className="input"
                min="100"
                max="16000"
                step="100"
              />
              <p className="text-xs text-neutral-400 mt-1">Longitud máxima del contenido (100-16,000).</p>
            </div>
            <div>
              <label htmlFor="temperature" className="block text-sm font-medium text-neutral-300 mb-2">Temperatura</label>
              <input
                type="range"
                id="temperature"
                value={config.temperature || 0.7} // Default value for display
                onChange={(e) => setConfig(p => ({...p, temperature: parseFloat(e.target.value)}))}
                className="w-full mt-2"
                min="0"
                max="2"
                step="0.1"
              />
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Preciso</span>
                <span className="font-medium">{config.temperature || 0.7}</span>
                <span>Creativo</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-neutral-700">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <><div className="loading-spinner h-4 w-4 mr-2" /> Guardando...</>
              ) : (
                <><Save className="h-4 w-4 mr-2" /> Guardar</>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Information Card */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-neutral-100">Información Importante</h3>
              <div className="mt-2 text-sm text-neutral-300 space-y-2">
                <p>• Tu API key se almacena de forma segura y nunca sale de tu servidor.</p>
                <p>• El uso de APIs puede generar costos según tu plan con el proveedor.</p>
                <p>• Para OpenRouter, asegúrate de que la URL Base sea correcta (normalmente `https://openrouter.ai/api/v1`).</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

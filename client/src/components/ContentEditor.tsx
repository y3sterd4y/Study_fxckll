import { useState, useEffect } from 'react'
import { Save, Eye, Edit3, Trash2, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { contentApi } from '../lib/api'
import type { SubSubtopic, Content } from '../types'
import MonacoEditor from '@monaco-editor/react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface ContentEditorProps {
  subSubtopic: SubSubtopic
  onContentSaved: () => void
}

const ContentEditor = ({ subSubtopic, onContentSaved }: ContentEditorProps) => {
  const [content, setContent] = useState('')
  const [originalContent, setOriginalContent] = useState('')
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [permanentContent, setPermanentContent] = useState<Content | null>(null)
  const [temporaryContent, setTemporaryContent] = useState<Content | null>(null)

  useEffect(() => {
    loadContent()
  }, [subSubtopic.id])

  useEffect(() => {
    setHasChanges(content !== originalContent)
  }, [content, originalContent])

  const loadContent = async () => {
    try {
      setLoading(true)
      const response = await contentApi.get(subSubtopic.id)
      if (response.data.success) {
        const data = response.data.data
        setPermanentContent(data.permanent_content || null)
        setTemporaryContent(data.temporary_content || null)
        
        const currentContent = data.temporary_content?.content_text || 
                              data.permanent_content?.content_text || 
                              ''
        
        setContent(currentContent)
        setOriginalContent(currentContent)
      }
    } catch (error) {
      console.error('Error cargando contenido:', error)
      toast.error('Error al cargar el contenido')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTemporary = async () => {
    try {
      setSaving(true)
      const response = await contentApi.saveTemporary({
        sub_subtopic_id: subSubtopic.id,
        content: content
      })

      if (response.data.success) {
        setTemporaryContent(response.data.data)
        setOriginalContent(content)
        toast.success('Contenido temporal guardado')
      }
    } catch (error) {
      console.error('Error guardando contenido temporal:', error)
      toast.error('Error al guardar el contenido temporal')
    } finally {
      setSaving(false)
    }
  }

  const handleSavePermanent = async () => {
    try {
      setSaving(true)
      const response = await contentApi.savePermanent({
        sub_subtopic_id: subSubtopic.id,
        content: content
      })

      if (response.data.success) {
        setPermanentContent(response.data.data)
        setTemporaryContent(null)
        setOriginalContent(content)
        toast.success('Contenido guardado permanentemente')
        onContentSaved()
      }
    } catch (error) {
      console.error('Error guardando contenido permanente:', error)
      toast.error('Error al guardar el contenido permanente')
    } finally {
      setSaving(false)
    }
  }

  const handleDiscardChanges = () => {
    if (confirm('¿Estás seguro de que quieres descartar los cambios no guardados?')) {
      setContent(originalContent)
      setHasChanges(false)
    }
  }

  const handleClearContent = async () => {
    if (confirm('¿Estás seguro de que quieres eliminar todo el contenido?')) {
      try {
        setSaving(true)
        await contentApi.deleteTemporary(subSubtopic.id)
        setContent('')
        setOriginalContent('')
        setTemporaryContent(null)
        setHasChanges(false)
        toast.success('Contenido eliminado')
      } catch (error) {
        console.error('Error eliminando contenido:', error)
        toast.error('Error al eliminar el contenido')
      } finally {
        setSaving(false)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="loading-spinner h-8 w-8"></div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-neutral-800 text-neutral-200">
      {/* Toolbar */}
      <div className="border-b border-neutral-700 bg-neutral-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('edit')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'edit'
                  ? 'bg-primary-500/20 text-primary-300'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Edit3 className="h-4 w-4 mr-1 inline" />
              Editar
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'preview'
                  ? 'bg-primary-500/20 text-primary-300'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Eye className="h-4 w-4 mr-1 inline" />
              Vista Previa
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {hasChanges && (
              <button
                onClick={handleDiscardChanges}
                className="btn-secondary text-sm"
                disabled={saving}
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Descartar
              </button>
            )}
            
            <button
              onClick={handleSaveTemporary}
              className="btn-secondary text-sm"
              disabled={saving || !hasChanges}
            >
              <Save className="h-4 w-4 mr-1" />
              {saving ? 'Guardando...' : 'Guardar Temporal'}
            </button>
            
            <button
              onClick={handleSavePermanent}
              className="btn-primary text-sm"
              disabled={saving || !content.trim()}
            >
              <Save className="h-4 w-4 mr-1" />
              {saving ? 'Guardando...' : 'Guardar Final'}
            </button>

            <button
              onClick={handleClearContent}
              className="btn-danger text-sm"
              disabled={saving || !content.trim()}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Limpiar
            </button>
          </div>
        </div>

        {/* Status indicators */}
        <div className="flex items-center space-x-4 mt-2 text-xs text-neutral-400">
          {temporaryContent && (
            <span className="flex items-center">
              <div className="h-2 w-2 bg-yellow-400 rounded-full mr-2"></div>
              Contenido temporal
            </span>
          )}
          {permanentContent && (
            <span className="flex items-center">
              <div className="h-2 w-2 bg-green-400 rounded-full mr-2"></div>
              Contenido guardado
            </span>
          )}
          {hasChanges && (
            <span className="flex items-center text-orange-400">
              <div className="h-2 w-2 bg-orange-400 rounded-full mr-2"></div>
              Cambios sin guardar
            </span>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'edit' ? (
          <MonacoEditor
            height="100%"
            language="markdown"
            value={content}
            onChange={(value) => setContent(value || '')}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              wordWrap: 'on',
              lineNumbers: 'on',
              folding: true,
              lineDecorationsWidth: 10,
              lineNumbersMinChars: 3,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 16, bottom: 16 },
              fontSize: 14,
              fontFamily: 'JetBrains Mono, monospace',
              background: '#1E1E1E',
            }}
          />
        ) : (
          <div className="h-full overflow-y-auto p-6 bg-neutral-900 markdown-content">
            {content.trim() ? (
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={vscDarkPlus}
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
                {content}
              </ReactMarkdown>
            ) : (
              <div className="text-center py-12">
                <Edit3 className="mx-auto h-12 w-12 text-neutral-500" />
                <h3 className="mt-2 text-sm font-medium text-neutral-200">
                  Sin contenido
                </h3>
                <p className="mt-1 text-sm text-neutral-400">
                  Este subtema no tiene contenido aún. Usa el editor para agregar contenido o genera contenido con IA.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ContentEditor

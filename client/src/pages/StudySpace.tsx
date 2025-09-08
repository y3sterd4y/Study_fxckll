import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ChevronDown,
  FileText,
  Brain,
  PanelLeftClose,
  PanelLeftOpen,
  Book
} from 'lucide-react'
import toast from 'react-hot-toast'
import { subjectsApi } from '../lib/api'
import type { Subject, Topic, SubSubtopic } from '../types'
import ContentEditor from '../components/ContentEditor'
import AIGenerator from '../components/AIGenerator'

const StudySpace = () => {
  const { subjectId } = useParams<{ subjectId: string }>()
  const [subject, setSubject] = useState<Subject & { topics: Topic[] } | null>(null)
  const [selectedSubSubtopic, setSelectedSubSubtopic] = useState<SubSubtopic | null>(null)
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set())
  const [expandedSubtopics, setExpandedSubtopics] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [showAIGenerator, setShowAIGenerator] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    if (subjectId) {
      loadSubject(parseInt(subjectId))
    }
  }, [subjectId])

  // Keyboard shortcut for toggling sidebar (Ctrl/Cmd + B)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault()
        toggleSidebar()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const loadSubject = async (id: number) => {
    try {
      setLoading(true)
      const response = await subjectsApi.getById(id)
      if (response.data.success) {
        setSubject(response.data.data)
        // Expandir el primer tema por defecto
        if (response.data.data.topics.length > 0) {
          setExpandedTopics(new Set([response.data.data.topics[0].id]))
        }
      }
    } catch (error) {
      console.error('Error cargando materia:', error)
      toast.error('Error al cargar la materia')
    } finally {
      setLoading(false)
    }
  }

  const toggleTopic = (topicId: number) => {
    const newExpanded = new Set(expandedTopics)
    if (newExpanded.has(topicId)) {
      newExpanded.delete(topicId)
    } else {
      newExpanded.add(topicId)
    }
    setExpandedTopics(newExpanded)
  }

  const toggleSubtopic = (subtopicId: number) => {
    const newExpanded = new Set(expandedSubtopics)
    if (newExpanded.has(subtopicId)) {
      newExpanded.delete(subtopicId)
    } else {
      newExpanded.add(subtopicId)
    }
    setExpandedSubtopics(newExpanded)
  }

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed)
  }

  const handleSubSubtopicSelect = (subSubtopic: SubSubtopic) => {
    setSelectedSubSubtopic(subSubtopic)
    setShowAIGenerator(false)
  }

  const handleContentGenerated = () => {
    setShowAIGenerator(false)
    // Recargar el contenido del sub-subtema seleccionado
    if (selectedSubSubtopic) {
      // El ContentEditor se encargará de recargar el contenido
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner h-8 w-8"></div>
      </div>
    )
  }

  if (!subject) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-12 w-12 text-neutral-500" />
        <h3 className="mt-2 text-sm font-medium text-neutral-100">Materia no encontrada</h3>
        <p className="mt-1 text-sm text-neutral-400">
          La materia que buscas no existe o ha sido eliminada.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex">
      {/* Sidebar */}
      <div className={`sidebar transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'w-16' : 'w-80'
      }`}>
        <div className="p-4 border-b border-neutral-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                to="/"
                className="text-neutral-400 hover:text-neutral-200 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              {!sidebarCollapsed && (
                <>
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-semibold text-sm"
                    style={{ backgroundColor: subject.color }}
                  >
                    {subject.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-semibold text-neutral-100 truncate">
                      {subject.name}
                    </h2>
                    <p className="text-sm text-neutral-400 truncate">
                      {subject.description || 'Sin descripción'}
                    </p>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={toggleSidebar}
              className="text-neutral-400 hover:text-neutral-200 transition-colors p-1"
              title={sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <div className="p-4">
          {!sidebarCollapsed && (
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-neutral-300">Temas y Subtemas</h3>
              <span className="text-xs text-neutral-400">
                {subject.topics.reduce((acc, topic) => acc + topic.subtopics_count, 0)} subtemas
              </span>
            </div>
          )}

          {sidebarCollapsed ? (
            <div className="flex flex-col items-center py-8 space-y-4">
              <Book className="h-8 w-8 text-neutral-500" />
              <div className="text-xs text-neutral-400 text-center">
                {subject.topics.reduce((acc, topic) => acc + topic.subtopics_count, 0)} subtemas
              </div>
            </div>
          ) : (
            <nav className="space-y-1">
              {subject.topics.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-8 w-8 text-neutral-500" />
                  <p className="mt-2 text-sm text-neutral-400">No hay temas</p>
                  <p className="text-xs text-neutral-500">
                    Ve a la gestión de la materia para agregar temas
                  </p>
                </div>
              ) : (
              subject.topics.map((topic) => (
                <div key={topic.id}>
                  <button
                    onClick={() => toggleTopic(topic.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-300 hover:bg-neutral-700 rounded-md transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      {expandedTopics.has(topic.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      <span className="font-medium">{topic.title}</span>
                    </div>
                    <span className="text-xs text-neutral-400">
                      {topic.subtopics_count}
                    </span>
                  </button>

                  {expandedTopics.has(topic.id) && topic.subtopics && (
                    <div className="ml-6 mt-1 space-y-1">
                      {topic.subtopics.map((subtopic) => (
                        <div key={subtopic.id}>
                          <button
                            onClick={() => toggleSubtopic(subtopic.id)}
                            className="w-full flex items-center justify-between px-3 py-2 text-sm text-neutral-400 hover:bg-neutral-700 rounded-md transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              {expandedSubtopics.has(subtopic.id) ? (
                                <ChevronDown className="h-3 w-3" />
                              ) : (
                                <ChevronRight className="h-3 w-3" />
                              )}
                              <span className="truncate">{subtopic.title}</span>
                            </div>
                            <span className="text-xs text-neutral-500">
                              {subtopic.sub_subtopics_count}
                            </span>
                          </button>

                          {expandedSubtopics.has(subtopic.id) && subtopic.sub_subtopics && (
                            <div className="ml-6 mt-1 space-y-1">
                              {subtopic.sub_subtopics.map((subSubtopic) => (
                                <button
                                  key={subSubtopic.id}
                                  onClick={() => handleSubSubtopicSelect(subSubtopic)}
                                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
                                    selectedSubSubtopic?.id === subSubtopic.id
                                      ? 'bg-primary-500/10 text-primary-300 border-r-2 border-primary-500'
                                      : 'text-neutral-400 hover:bg-neutral-700'
                                  }`}
                                >
                                  <div className="flex items-center space-x-2">
                                    <FileText className="h-3 w-3" />
                                    <span className="truncate">{subSubtopic.title}</span>
                                  </div>
                                  {subSubtopic.content_text && (
                                    <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                                  )}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            </nav>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {selectedSubSubtopic ? (
          <>
            {/* Header */}
            <div className="border-b border-neutral-700 bg-neutral-800 px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold text-neutral-100">
                    {selectedSubSubtopic.title}
                  </h1>
                  <p className="text-sm text-neutral-400 mt-1">
                    {selectedSubSubtopic.description || 'Sin descripción'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowAIGenerator(true)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Brain className="h-4 w-4" />
                    <span>Generar con IA</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Content Editor */}
            <div className="flex-1 overflow-hidden">
              <ContentEditor
                subSubtopic={selectedSubSubtopic}
                onContentSaved={handleContentGenerated}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText className="mx-auto h-12 w-12 text-neutral-500" />
              <h3 className="mt-2 text-sm font-medium text-neutral-100">
                Selecciona un sub-subtema
              </h3>
              <p className="mt-1 text-sm text-neutral-400">
                Elige un sub-subtema de la barra lateral para comenzar a estudiar
              </p>
            </div>
          </div>
        )}
      </div>

      {/* AI Generator Modal */}
      {showAIGenerator && selectedSubSubtopic && (
        <AIGenerator
          subSubtopic={selectedSubSubtopic}
          onClose={() => setShowAIGenerator(false)}
          onContentGenerated={handleContentGenerated}
        />
      )}
    </div>
  )
}

export default StudySpace

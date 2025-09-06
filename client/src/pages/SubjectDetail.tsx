import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  Plus, 
  Edit3, 
  Trash2, 
  MoreVertical,
  BookOpen,
  FileText,
  FolderOpen,
  Calendar,
  Upload
} from 'lucide-react'
import toast from 'react-hot-toast'
import { subjectsApi, topicsApi, subtopicsApi, Subject, Topic, Subtopic } from '../lib/api'
import CreateTopicModal from '../components/CreateTopicModal'
import CreateSubtopicModal from '../components/CreateSubtopicModal'
import EditTopicModal from '../components/EditTopicModal'
import EditSubtopicModal from '../components/EditSubtopicModal'
import ImportTemarioModal from '../components/ImportTemarioModal'

const SubjectDetail = () => {
  const { id } = useParams<{ id: string }>()
  const [subject, setSubject] = useState<Subject & { topics: Topic[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreateTopicModal, setShowCreateTopicModal] = useState(false)
  const [showCreateSubtopicModal, setShowCreateSubtopicModal] = useState(false)
  const [showEditTopicModal, setShowEditTopicModal] = useState(false)
  const [showEditSubtopicModal, setShowEditSubtopicModal] = useState(false)
  const [showImportTemarioModal, setShowImportTemarioModal] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [selectedSubtopic, setSelectedSubtopic] = useState<Subtopic | null>(null)
  const [showDropdown, setShowDropdown] = useState<{ type: 'topic' | 'subtopic', id: number } | null>(null)

  useEffect(() => {
    if (id) {
      loadSubject(parseInt(id))
    }
  }, [id])

  const loadSubject = async (subjectId: number) => {
    try {
      setLoading(true)
      const response = await subjectsApi.getById(subjectId)
      if (response.data.success) {
        setSubject(response.data.data)
      }
    } catch (error) {
      console.error('Error cargando materia:', error)
      toast.error('Error al cargar la materia')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTopic = async (topicId: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este tema? Esta acción eliminará todos los subtemas asociados.')) {
      return
    }

    try {
      const response = await topicsApi.delete(topicId)
      if (response.data.success) {
        toast.success('Tema eliminado exitosamente')
        loadSubject(parseInt(id!))
      }
    } catch (error) {
      console.error('Error eliminando tema:', error)
      toast.error('Error al eliminar el tema')
    }
  }

  const handleDeleteSubtopic = async (subtopicId: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este subtema? Esta acción eliminará todo el contenido asociado.')) {
      return
    }

    try {
      const response = await subtopicsApi.delete(subtopicId)
      if (response.data.success) {
        toast.success('Subtema eliminado exitosamente')
        loadSubject(parseInt(id!))
      }
    } catch (error) {
      console.error('Error eliminando subtema:', error)
      toast.error('Error al eliminar el subtema')
    }
  }

  const handleEditTopic = (topic: Topic) => {
    setSelectedTopic(topic)
    setShowEditTopicModal(true)
    setShowDropdown(null)
  }

  const handleEditSubtopic = (subtopic: Subtopic) => {
    setSelectedSubtopic(subtopic)
    setShowEditSubtopicModal(true)
    setShowDropdown(null)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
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
        <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Materia no encontrada</h3>
        <p className="mt-1 text-sm text-gray-500">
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div className="flex items-center space-x-3">
            <div 
              className="h-12 w-12 rounded-lg flex items-center justify-center text-white font-semibold text-lg"
              style={{ backgroundColor: subject.color }}
            >
              {subject.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{subject.name}</h1>
              <p className="text-gray-600">{subject.description || 'Sin descripción'}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            to={`/study/${subject.id}`}
            className="btn-primary"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Estudiar
          </Link>
          <button
            onClick={() => setShowImportTemarioModal(true)}
            className="btn-secondary"
          >
            <Upload className="h-4 w-4 mr-2" />
            Importar Temario
          </button>
          <button
            onClick={() => setShowCreateTopicModal(true)}
            className="btn-secondary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Tema
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FolderOpen className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Temas</p>
                <p className="text-2xl font-semibold text-gray-900">{subject.topics.length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Subtemas</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {subject.topics.reduce((acc, topic) => acc + topic.subtopics_count, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Creada</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {formatDate(subject.created_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topics List */}
      {subject.topics.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay temas</h3>
          <p className="mt-1 text-sm text-gray-500">
            Comienza agregando temas a esta materia.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreateTopicModal(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Crear Primer Tema
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {subject.topics.map((topic) => (
            <div key={topic.id} className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FolderOpen className="h-5 w-5 text-primary-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {topic.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {topic.description || 'Sin descripción'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {topic.subtopics_count} subtemas
                    </span>
                    <div className="relative">
                      <button
                        onClick={() => setShowDropdown(
                          showDropdown?.type === 'topic' && showDropdown?.id === topic.id 
                            ? null 
                            : { type: 'topic', id: topic.id }
                        )}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <MoreVertical className="h-5 w-5" />
                      </button>
                      
                      {showDropdown?.type === 'topic' && showDropdown?.id === topic.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                          <div className="py-1">
                            <button
                              onClick={() => handleEditTopic(topic)}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <Edit3 className="h-4 w-4 mr-3" />
                              Editar Tema
                            </button>
                            <button
                              onClick={() => {
                                setSelectedTopic(topic)
                                setShowCreateSubtopicModal(true)
                                setShowDropdown(null)
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <Plus className="h-4 w-4 mr-3" />
                              Agregar Subtema
                            </button>
                            <button
                              onClick={() => handleDeleteTopic(topic.id)}
                              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 mr-3" />
                              Eliminar Tema
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {topic.subtopics && topic.subtopics.length > 0 && (
                <div className="card-body pt-0">
                  <div className="space-y-2">
                    {topic.subtopics.map((subtopic) => (
                      <div key={subtopic.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              {subtopic.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {subtopic.description || 'Sin descripción'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {subtopic.content_text && (
                            <div className="h-2 w-2 bg-green-400 rounded-full" title="Tiene contenido"></div>
                          )}
                          <div className="relative">
                            <button
                              onClick={() => setShowDropdown(
                                showDropdown?.type === 'subtopic' && showDropdown?.id === subtopic.id 
                                  ? null 
                                  : { type: 'subtopic', id: subtopic.id }
                              )}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            
                            {showDropdown?.type === 'subtopic' && showDropdown?.id === subtopic.id && (
                              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                                <div className="py-1">
                                  <Link
                                    to={`/study/${subject.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    onClick={() => setShowDropdown(null)}
                                  >
                                    <BookOpen className="h-4 w-4 mr-3" />
                                    Estudiar
                                  </Link>
                                  <button
                                    onClick={() => handleEditSubtopic(subtopic)}
                                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  >
                                    <Edit3 className="h-4 w-4 mr-3" />
                                    Editar Subtema
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSubtopic(subtopic.id)}
                                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4 mr-3" />
                                    Eliminar Subtema
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showCreateTopicModal && (
        <CreateTopicModal
          subjectId={subject.id}
          onClose={() => setShowCreateTopicModal(false)}
          onSuccess={() => {
            setShowCreateTopicModal(false)
            loadSubject(parseInt(id!))
          }}
        />
      )}

      {showCreateSubtopicModal && selectedTopic && (
        <CreateSubtopicModal
          topicId={selectedTopic.id}
          onClose={() => {
            setShowCreateSubtopicModal(false)
            setSelectedTopic(null)
          }}
          onSuccess={() => {
            setShowCreateSubtopicModal(false)
            setSelectedTopic(null)
            loadSubject(parseInt(id!))
          }}
        />
      )}

      {showEditTopicModal && selectedTopic && (
        <EditTopicModal
          topic={selectedTopic}
          onClose={() => {
            setShowEditTopicModal(false)
            setSelectedTopic(null)
          }}
          onSuccess={() => {
            setShowEditTopicModal(false)
            setSelectedTopic(null)
            loadSubject(parseInt(id!))
          }}
        />
      )}

      {showEditSubtopicModal && selectedSubtopic && (
        <EditSubtopicModal
          subtopic={selectedSubtopic}
          onClose={() => {
            setShowEditSubtopicModal(false)
            setSelectedSubtopic(null)
          }}
          onSuccess={() => {
            setShowEditSubtopicModal(false)
            setSelectedSubtopic(null)
            loadSubject(parseInt(id!))
          }}
        />
      )}

      {showImportTemarioModal && (
        <ImportTemarioModal
          subjectId={subject.id}
          onClose={() => setShowImportTemarioModal(false)}
          onSuccess={() => {
            setShowImportTemarioModal(false)
            loadSubject(parseInt(id!))
          }}
        />
      )}
    </div>
  )
}

export default SubjectDetail

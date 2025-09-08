import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  BookOpen, 
  Edit3, 
  Trash2, 
  MoreVertical,
  FolderOpen,
  FileText,
  Calendar
} from 'lucide-react'
import toast from 'react-hot-toast'
import { subjectsApi } from '../lib/api'
import type { Subject } from '../types'
import CreateSubjectModal from '../components/CreateSubjectModal'
import EditSubjectModal from '../components/EditSubjectModal'

const Dashboard = () => {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [showDropdown, setShowDropdown] = useState<number | null>(null)

  useEffect(() => {
    loadSubjects()
  }, [])

  const loadSubjects = async () => {
    try {
      setLoading(true)
      const response = await subjectsApi.getAll()
      if (response.data.success) {
        setSubjects(response.data.data)
      }
    } catch (error) {
      console.error('Error cargando materias:', error)
      toast.error('Error al cargar las materias')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteSubject = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta materia? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const response = await subjectsApi.delete(id)
      if (response.data.success) {
        toast.success('Materia eliminada exitosamente')
        loadSubjects()
      }
    } catch (error) {
      console.error('Error eliminando materia:', error)
      toast.error('Error al eliminar la materia')
    }
  }

  const handleEditSubject = (subject: Subject) => {
    setSelectedSubject(subject)
    setShowEditModal(true)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Mis Materias</h1>
          <p className="text-neutral-400">Gestiona tus materias universitarias y su contenido</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva Materia</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BookOpen className="h-8 w-8 text-primary-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-400">Total Materias</p>
                <p className="text-2xl font-semibold text-neutral-100">{subjects.length}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FolderOpen className="h-8 w-8 text-green-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-400">Total Temas</p>
                <p className="text-2xl font-semibold text-neutral-100">
                  {subjects.reduce((acc, subject) => acc + subject.topics_count, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-400">Total Subtemas</p>
                <p className="text-2xl font-semibold text-neutral-100">
                  {subjects.reduce((acc, subject) => acc + subject.subtopics_count, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-neutral-500" />
          <h3 className="mt-2 text-sm font-medium text-neutral-100">No hay materias</h3>
          <p className="mt-1 text-sm text-neutral-400">
            Comienza creando tu primera materia universitaria.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Crear Materia
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="card hover:shadow-md transition-shadow">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: subject.color }}
                    >
                      {subject.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-neutral-100 truncate">
                        {subject.name}
                      </h3>
                      <p className="text-sm text-neutral-400 truncate">
                        {subject.description || 'Sin descripción'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <button
                      onClick={() => setShowDropdown(showDropdown === subject.id ? null : subject.id)}
                      className="text-neutral-400 hover:text-neutral-200"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>
                    
                    {showDropdown === subject.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-neutral-800 rounded-md shadow-lg z-10 border border-neutral-700">
                        <div className="py-1">
                          <Link
                            to={`/subject/${subject.id}`}
                            className="flex items-center px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700"
                            onClick={() => setShowDropdown(null)}
                          >
                            <Edit3 className="h-4 w-4 mr-3" />
                            Gestionar
                          </Link>
                          <button
                            onClick={() => handleEditSubject(subject)}
                            className="flex items-center w-full px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700"
                          >
                            <Edit3 className="h-4 w-4 mr-3" />
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteSubject(subject.id)}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4 mr-3" />
                            Eliminar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between text-sm text-neutral-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <FolderOpen className="h-4 w-4 mr-1" />
                      {subject.topics_count} temas
                    </span>
                    <span className="flex items-center">
                      <FileText className="h-4 w-4 mr-1" />
                      {subject.subtopics_count} subtemas
                    </span>
                  </div>
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {formatDate(subject.created_at)}
                  </span>
                </div>
                
                <div className="mt-4 flex space-x-2">
                  <Link
                    to={`/subject/${subject.id}`}
                    className="flex-1 btn-secondary text-center"
                  >
                    Gestionar
                  </Link>
                  <Link
                    to={`/study/${subject.id}`}
                    className="flex-1 btn-primary text-center"
                  >
                    Estudiar
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateSubjectModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false)
            loadSubjects()
          }}
        />
      )}

      {showEditModal && selectedSubject && (
        <EditSubjectModal
          subject={selectedSubject}
          onClose={() => {
            setShowEditModal(false)
            setSelectedSubject(null)
          }}
          onSuccess={() => {
            setShowEditModal(false)
            setSelectedSubject(null)
            loadSubjects()
          }}
        />
      )}
    </div>
  )
}

export default Dashboard


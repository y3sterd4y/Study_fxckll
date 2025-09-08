import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ChevronRight, Book, FileText, PlusCircle, Edit } from 'lucide-react'
import toast from 'react-hot-toast'
import { subjectsApi } from '../lib/api'
import { Subject as SubjectType, Topic } from '../types'

const Subject = () => {
  const [subject, setSubject] = useState<SubjectType | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTopic, setActiveTopic] = useState<number | null>(null)
  const [activeSubtopic, setActiveSubtopic] = useState<number | null>(null)
  const { id } = useParams<{ id: string }>()

  useEffect(() => {
    if (id) {
      loadSubjectData()
    }
  }, [id])

  const loadSubjectData = async () => {
    try {
      setLoading(true)
      const response = await subjectsApi.getById(Number(id))
      if (response.data.success) {
        setSubject(response.data.data)
        // Expand the first topic and subtopic by default
        if (response.data.data.topics && response.data.data.topics.length > 0) {
          setActiveTopic(response.data.data.topics[0].id)
          if (response.data.data.topics[0].subtopics && response.data.data.topics[0].subtopics.length > 0) {
            setActiveSubtopic(response.data.data.topics[0].subtopics[0].id)
          }
        }
      } else {
        toast.error(response.data.error || 'Error al cargar la materia')
      }
    } catch (error) {
      console.error('Error fetching subject:', error)
      toast.error('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="loading-spinner"></div></div>
  }

  if (!subject) {
    return <div className="text-center text-gray-500">Materia no encontrada.</div>
  }

  const toggleTopic = (topicId: number) => setActiveTopic(activeTopic === topicId ? null : topicId)
  const toggleSubtopic = (subtopicId: number) => setActiveSubtopic(activeSubtopic === subtopicId ? null : subtopicId)

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center text-sm text-gray-500">
        <Link to="/" className="hover:text-primary-600">Materias</Link>
        <ChevronRight className="h-4 w-4 mx-1" />
        <span>{subject.name}</span>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{subject.name}</h1>
        <button className="btn-secondary">
          <PlusCircle className="h-4 w-4 mr-2" />
          Agregar Tema
        </button>
      </div>

      {/* Topics List */}
      <div className="space-y-3">
        {subject.topics?.map((topic: Topic) => (
          <div key={topic.id} className="card card-compact">
            {/* Topic Header */}
            <div className="card-header cursor-pointer hover:bg-gray-50" onClick={() => toggleTopic(topic.id)}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center space-x-3">
                  <Book className="h-5 w-5 text-primary-600" />
                  <span className="font-semibold text-lg">{topic.title}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500">{topic.subtopics?.length || 0} subtemas</span>
                  <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${activeTopic === topic.id ? 'rotate-90' : ''}`} />
                </div>
              </div>
            </div>

            {/* Subtopics (collapsible) */}
            {activeTopic === topic.id && (
              <div className="card-body pl-8 pr-4 py-2 border-t border-gray-200">
                {topic.subtopics?.map(subtopic => (
                  <div key={subtopic.id} className="py-2">
                    <div className="flex items-center justify-between cursor-pointer hover:text-primary-700" onClick={() => toggleSubtopic(subtopic.id)}>
                      <div className="flex items-center space-x-3">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-gray-800">{subtopic.title}</span>
                      </div>
                      <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${activeSubtopic === subtopic.id ? 'rotate-90' : ''}`} />
                    </div>

                    {/* Sub-subtopics (collapsible) */}
                    {activeSubtopic === subtopic.id && (
                      <ul className="mt-2 pl-7 space-y-2">
                        {subtopic.sub_subtopics?.map(subSubtopic => (
                          <li key={subSubtopic.id}>
                            <Link to={`/content/${subSubtopic.id}`} className="flex items-center justify-between text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-md p-2 group">
                              <span>{subSubtopic.title}</span>
                              <Edit className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                          </li>
                        ))}
                        {/* Add new sub-subtopic button */}
                         <li className="pl-2">
                          <button className="flex items-center text-sm text-gray-500 hover:text-primary-600">
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Agregar nuevo
                          </button>
                        </li>
                      </ul>
                    )}
                  </div>
                ))}
                 <div className="pl-2 mt-2">
                  <button className="flex items-center text-sm text-gray-500 hover:text-primary-600">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Agregar Subtema
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Subject

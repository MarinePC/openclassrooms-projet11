//src/app/(main)/projects/[id]/page.tsx

'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Project, Task } from '@/types'
import IaModal from '@/components/modals/IaModal'
import TaskModal from '@/components/modals/TaskModal'
import ProjectModal from '@/components/modals/ProjectModal'
import styles from '@/styles/project-detail.module.css'
import { useAuth } from '@/contexts/AuthContext'

function getInitials(name: string | null) {
  if (!name) return '?'
  return name.split(' ').map((word) => word[0]).join('').toUpperCase().slice(0, 2)
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    TODO: 'À faire',
    IN_PROGRESS: 'En cours',
    DONE: 'Terminée',
    CANCELLED: 'Annulée',
  }
  return (
    <span className={`${styles.status} ${styles[status.toLowerCase()]}`}>
      {labels[status] || status}
    </span>
  )
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

function TaskMenu({
  task,
  projectId,
  onEdit,
  onDeleted,
}: {
  task: Task
  projectId: string
  onEdit: () => void
  onDeleted: () => void
}) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm(`Supprimer "${task.title}" ?`)) return
    setIsDeleting(true)
    try {
      await fetch(`/api/projects/${projectId}/tasks/${task.id}`, { method: 'DELETE' })
      onDeleted()
    } catch {
      console.error('Erreur suppression')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className={styles.taskMenuPopover}>
      <h4 className={styles.taskMenuTitle}>{task.title}</h4>
      <p className={styles.taskMenuDesc}>{task.description}</p>
      <div className={styles.taskMenuActions}>
        <button
          type="button"
          className={styles.taskMenuDelete}
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <Image src="/trash-icone.svg" alt="" width={14} height={14} />
          {isDeleting ? 'Suppression...' : 'Supprimer'}
        </button>
        <span className={styles.taskMenuDivider}>|</span>
        <button type="button" className={styles.taskMenuEdit} onClick={onEdit}>
          <Image src="/pen-icone.svg" alt="" width={14} height={14} />
          Modifier
        </button>
      </div>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showIaModal, setShowIaModal] = useState(false)
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [activeTaskMenu, setActiveTaskMenu] = useState<Task | null>(null)
  const [showEditProject, setShowEditProject] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedComments, setExpandedComments] = useState<string | null>(null)
  const [newComment, setNewComment] = useState('')
  const [postingComment, setPostingComment] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        fetch(`/api/projects/${id}`),
        fetch(`/api/projects/${id}/tasks`),
      ])
      const projectData = await projectRes.json()
      const tasksData = await tasksRes.json()
      setProject(projectData.data?.project || null)
      setTasks(tasksData.data?.tasks || [])
    } catch {
      console.error('Erreur lors du chargement')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handlePostComment = async (taskId: string) => {
    if (!newComment.trim()) return
    setPostingComment(true)
    try {
      await fetch(`/api/projects/${id}/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment.trim() }),
      })
      setNewComment('')
      fetchData()
    } catch {
      console.error('Erreur envoi commentaire')
    } finally {
      setPostingComment(false)
    }
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter
      const query = searchQuery.trim().toLowerCase()
      const matchesSearch =
        query.length === 0 ||
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })
  }, [tasks, statusFilter, searchQuery])

  const calendarTasks = useMemo(() => {
    return [...filteredTasks]
      .filter((t) => t.dueDate)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
  }, [filteredTasks])

  if (isLoading) return <p className={styles.loading}>Chargement...</p>
  if (!project) return <p className={styles.loading}>Projet introuvable</p>

  const isOwnerOrAdmin =
    project.ownerId === user?.id ||
    project.members?.some((m) => m.user.id === user?.id && m.role === 'ADMIN')

  const contributors = project.members?.filter(
    (member) => member.user.id !== project.ownerId
  ) || []

  const allMembers = [
    ...(project.owner ? [{
      id: project.ownerId,
      role: 'OWNER' as const,
      user: project.owner,
      joinedAt: project.createdAt,
    }] : []),
    ...(project.members || []),
  ]

  const displayedTasks = viewMode === 'calendar' ? calendarTasks : filteredTasks

  return (
    <main className={styles.page} onClick={() => setActiveTaskMenu(null)}>

      {/* En tête */}
      <section className={styles.projectHeader}>
        <div className={styles.projectHeaderLeft}>
          <button
            type="button"
            onClick={() => router.push('/projects')}
            className={styles.backButton}
            aria-label="Retour aux projets"
          >
            <Image src="/arrowleftgrey.svg" alt="" width={57} height={57} />
          </button>
          <div>
            <div className={styles.projectTitleRow}>
              <h1 className={styles.projectTitle}>{project.name}</h1>
              {isOwnerOrAdmin && (
                <button
                  type="button"
                  className={styles.editLink}
                  onClick={() => setShowEditProject(true)}
                >
                  Modifier
                </button>
              )}
            </div>
            <p className={styles.projectDesc}>{project.description}</p>
          </div>
        </div>

        {isOwnerOrAdmin && (
          <div className={styles.projectActions}>
            <button
              type="button"
              className={styles.createTaskButton}
              onClick={() => setShowCreateTask(true)}
            >
              Créer une tâche
            </button>
            <button
              type="button"
              className={styles.iaButton}
              onClick={() => setShowIaModal(true)}
            >
              <Image src="/white-star.svg" alt="" width={21} height={21} className={styles.iaIcon} />
              IA
            </button>
          </div>
        )}
      </section>

      {/* contributeurs */}
      <section className={styles.contributors}>
        <div className={styles.contributorsIntro}>
          <span className={styles.contributorsLabel}>Contributeurs</span>
          <span className={styles.contributorsCount}>{contributors.length + 1} personnes</span>
        </div>
        <div className={styles.contributorsList}>
          <div className={styles.contributor}>
            <span className={styles.contributorAvatarOwner}>{getInitials(project.owner?.name)}</span>
            <span className={styles.roleBadge}>Propriétaire</span>
          </div>
          {contributors.map((member) => (
            <div key={member.id} className={styles.contributor}>
              <span className={styles.contributorAvatar}>{getInitials(member.user.name)}</span>
              <span className={styles.contributorName}>{member.user.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* tasks */}
      <section className={styles.tasksContainer}>
        <div className={styles.tasksTopBar}>
          <div className={styles.tasksHeader}>
            <h2 className={styles.tasksTitle}>Tâches</h2>
            <p className={styles.tasksSubtitle}>
              {viewMode === 'calendar' ? "Par date d'échéance" : 'Par ordre de priorité'}
            </p>
          </div>
          <div className={styles.tasksToolbar}>
            <button
              type="button"
              className={`${styles.viewButton} ${viewMode === 'list' ? styles.viewButtonActive : ''}`}
              onClick={() => setViewMode('list')}
            >
              <Image src="/task-icon.svg" alt="" width={16} height={16} className={styles.toolbarIcon} />
              Liste
            </button>
            <button
              type="button"
              className={`${styles.viewButton} ${viewMode === 'calendar' ? styles.viewButtonActive : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <Image src="/orange-calendar.svg" alt="" width={15} height={17} className={styles.toolbarIcon} />
              Calendrier
            </button>
            <label htmlFor="status-filter" className={styles.statusFilter}>
              <span className={styles.srOnly}>Filtrer par statut</span>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={styles.statusSelect}
              >
                <option value="ALL">Statut</option>
                <option value="TODO">À faire</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="DONE">Terminée</option>
              </select>
              <Image src="/arrow-icone.svg" alt="" width={16} height={8} className={styles.statusIcon} />
            </label>
            <label htmlFor="task-search" className={styles.searchField}>
              <span className={styles.srOnly}>Rechercher une tâche</span>
              <input
                id="task-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une tâche"
                className={styles.searchInput}
              />
              <Image src="/search-icone.svg" alt="" width={14} height={14} className={styles.searchIcon} />
            </label>
          </div>
        </div>

        <div className={styles.tasksList}>
          {displayedTasks.length === 0 && (
            <p className={styles.empty}>Aucune tâche pour ce projet</p>
          )}
          {displayedTasks.map((task) => (
            <article key={task.id} className={styles.taskCard}>
              <div className={styles.taskTop}>
                <div className={styles.taskTitleRow}>
                  <h3 className={styles.taskTitle}>{task.title}</h3>
                  <StatusBadge status={task.status} />
                </div>
                {isOwnerOrAdmin && (
                  <div className={styles.taskMenuWrapper}>
                    <button
                      type="button"
                      className={styles.taskMenu}
                      aria-label="Options de la tâche"
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveTaskMenu(activeTaskMenu?.id === task.id ? null : task)
                      }}
                    >
                      •••
                    </button>
                    {activeTaskMenu?.id === task.id && (
                      <TaskMenu
                        task={task}
                        projectId={id}
                        onEdit={() => {
                          setEditingTask(task)
                          setActiveTaskMenu(null)
                        }}
                        onDeleted={() => {
                          setActiveTaskMenu(null)
                          fetchData()
                        }}
                      />
                    )}
                  </div>
                )}
              </div>

              <p className={styles.taskDesc}>{task.description}</p>

              {task.dueDate && (
                <p className={styles.taskDue}>
                  Échéance :
                  <Image src="/calendar.svg" alt="" width={13} height={15} className={styles.dueIcon} />
                  {formatDate(task.dueDate)}
                </p>
              )}

              <div className={styles.taskAssignees}>
                <span className={styles.assignLabel}>Assigné à :</span>
                {task.assignees?.map((assignee) => (
                  <span key={assignee.id} className={styles.assignee}>
                    <span className={styles.assigneeAvatar}>{getInitials(assignee.user.name)}</span>
                    <span className={styles.assigneeName}>{assignee.user.name}</span>
                  </span>
                ))}
              </div>

              {/* commentaires */}
              <div className={styles.taskFooter}>
                <button
                  type="button"
                  className={styles.commentsToggle}
                  aria-expanded={expandedComments === task.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    setExpandedComments(expandedComments === task.id ? null : task.id)
                    setNewComment('')
                  }}
                >
                  <span className={styles.taskComments}>
                    Commentaires ({task.comments?.length || 0})
                  </span>
                  <span
                    className={`${styles.collapseButton} ${expandedComments === task.id ? styles.collapseOpen : ''}`}
                    aria-hidden="true"
                  >
                    ⌃
                  </span>
                </button>
              </div>

              {/* commentaires dépliés */}
              {expandedComments === task.id && (
                <div className={styles.commentsSection}>
                  {task.comments?.length === 0 && (
                    <p className={styles.noComments}>Aucun commentaire pour l'instant</p>
                  )}
                  {task.comments?.map((comment) => (
                    <div key={comment.id} className={styles.comment}>
                      <span className={styles.commentAvatar}>{getInitials(comment.author.name)}</span>
                      <div className={styles.commentBody}>
                        <div className={styles.commentMeta}>
                          <span className={styles.commentAuthor}>{comment.author.name}</span>
                          <span className={styles.commentDate}>
                            {new Date(comment.createdAt).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                            }) + ', ' + new Date(comment.createdAt).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className={styles.commentContent}>{comment.content}</p>
                      </div>
                    </div>
                  ))}
                  <div className={styles.commentForm}>
                    <span className={styles.commentAvatarMe}>
                      {getInitials(user?.name ?? null)}
                    </span>
                    <div className={styles.commentInputWrapper}>
                      <label htmlFor={`comment-${task.id}`} className={styles.srOnly}>
                        Ajouter un commentaire
                      </label>
                      <textarea
                        id={`comment-${task.id}`}
                        name={`comment-${task.id}`}
                        className={styles.commentInput}
                        placeholder="Ajouter un commentaire..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={2}
                      />
                      <button
                        type="button"
                        className={styles.commentSubmit}
                        onClick={() => handlePostComment(task.id)}
                        disabled={postingComment || !newComment.trim()}
                      >
                        {postingComment ? 'Envoi...' : 'Envoyer'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {showIaModal && (
        <IaModal
          projectId={id}
          onClose={() => setShowIaModal(false)}
          onTasksAdded={() => { setShowIaModal(false); fetchData() }}
        />
      )}
      {showCreateTask && (
        <TaskModal
          projectId={id}
          mode="create"
          members={allMembers}
          onClose={() => setShowCreateTask(false)}
          onSaved={() => { setShowCreateTask(false); fetchData() }}
        />
      )}
      {editingTask && (
        <TaskModal
          projectId={id}
          mode="edit"
          task={editingTask}
          members={allMembers}
          onClose={() => setEditingTask(null)}
          onSaved={() => { setEditingTask(null); fetchData() }}
        />
      )}
      {showEditProject && (
        <ProjectModal
          mode="edit"
          project={project}
          onClose={() => setShowEditProject(false)}
          onSaved={() => { setShowEditProject(false); fetchData() }}
        />
      )}
    </main>
  )
}
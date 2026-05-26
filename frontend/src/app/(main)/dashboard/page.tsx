//src/app/(main)/dashboard/page.tsx

'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState, useCallback } from 'react'
import styles from '@/styles/dashboard.module.css'
import { useAuth } from '@/contexts/AuthContext'
import { Task } from '@/types'
import ProjectModal from '@/components/modals/ProjectModal'

type ViewMode = 'list' | 'kanban'

const STATUS_KEYS = ['TODO', 'IN_PROGRESS', 'DONE'] as const
type KanbanStatus = typeof STATUS_KEYS[number]

const statusLabels: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
  CANCELLED: 'Annulée',
}

const columnTitles: Record<KanbanStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminées',
}

function StatusBadge({ status }: { status: string }) {
  const cssClass = status.toLowerCase().replace('_', '')
  return (
    <span className={`${styles.statusBadge} ${styles[cssClass]}`}>
      {statusLabels[status] || status}
    </span>
  )
}

function TaskMenu({ task }: { task: Task }) {
  return (
    <div className={styles.taskMenuPopover}>
      <h4 className={styles.taskMenuTitle}>{task.title}</h4>
      <p className={styles.taskMenuDesc}>{task.description}</p>
      <a href={`/projects/${task.projectId}`} className={styles.taskMenuLink}>
        Voir le projet →
      </a>
    </div>
  )
}

function TaskCard({
  task,
  variant,
  activeTaskMenu,
  setActiveTaskMenu,
}: {
  task: Task
  variant: 'kanban' | 'list'
  activeTaskMenu: Task | null
  setActiveTaskMenu: (task: Task | null) => void
}) {
  return (
    <article className={`${styles.taskCard} ${variant === 'list' ? styles.taskCardList : ''}`}>
      <div className={styles.taskContent}>
        <div className={styles.taskText}>
          <div className={styles.taskTitleRow}>
            <h3 className={styles.taskTitle}>{task.title}</h3>
            {variant === 'kanban' && <StatusBadge status={task.status} />}
          </div>

          <p className={styles.taskDescription}>{task.description}</p>

          <div className={styles.taskMeta}>
            <span className={styles.metaItem}>
              <Image src="/foldergrey-icone.svg" alt="" width={15} height={15} />
              {task.project?.name}
            </span>

            {task.dueDate && (
              <>
                <span className={styles.metaDivider} />
                <span className={styles.metaItem}>
                  <Image src="/calendar.svg" alt="" width={15} height={15} />
                  {new Date(task.dueDate).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                  })}
                </span>
              </>
            )}

            <span className={styles.metaDivider} />
            <span className={styles.metaItem}>
              <Image src="/bubble-icon.svg" alt="" width={15} height={15} />
              {task.comments?.length || 0}
            </span>
          </div>
        </div>

        <div className={styles.taskActions}>
          {variant === 'list' && <StatusBadge status={task.status} />}

          <div className={styles.taskMenuWrapper}>
            <button
              type="button"
              className={styles.seeButton}
              onClick={(e) => {
                e.stopPropagation()
                setActiveTaskMenu(activeTaskMenu?.id === task.id ? null : task)
              }}
            >
              Voir
            </button>

            {activeTaskMenu?.id === task.id && <TaskMenu task={task} />}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [viewMode, setViewMode] = useState<ViewMode>('kanban')
  const [searchQuery, setSearchQuery] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateProject, setShowCreateProject] = useState(false)
  const [activeTaskMenu, setActiveTaskMenu] = useState<Task | null>(null)

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      const data = await res.json()
      setTasks(data.data?.tasks || [])
    } catch {
      console.error('Erreur lors du chargement')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return tasks
    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.project?.name.toLowerCase().includes(query)
    )
  }, [tasks, searchQuery])

  const tasksByStatus = useMemo(
    () => ({
      TODO: filteredTasks.filter((t) => t.status === 'TODO'),
      IN_PROGRESS: filteredTasks.filter((t) => t.status === 'IN_PROGRESS'),
      DONE: filteredTasks.filter((t) => t.status === 'DONE'),
    }),
    [filteredTasks]
  )

  if (isLoading) return <p className={styles.loading}>Chargement...</p>

  return (
    <main className={styles.page} onClick={() => setActiveTaskMenu(null)}>
      <section className={styles.hero}>
        <div>
          <h1 className={styles.title}>Tableau de bord</h1>
          <p className={styles.subtitle}>
            Bonjour {user?.name}, voici un aperçu de vos projets et tâches
          </p>
        </div>
        <button
          className={styles.createButton}
          onClick={() => setShowCreateProject(true)}
        >
          + Créer un projet
        </button>
      </section>

      <section className={styles.viewSwitcher} aria-label="Changer de vue">
        <button
          type="button"
          className={`${styles.viewButton} ${viewMode === 'list' ? styles.viewButtonActive : ''}`}
          onClick={() => setViewMode('list')}
        >
          <Image src="/task-icon.svg" alt="" width={16} height={16} />
          Liste
        </button>
        <button
          type="button"
          className={`${styles.viewButton} ${viewMode === 'kanban' ? styles.viewButtonActive : ''}`}
          onClick={() => setViewMode('kanban')}
        >
          <Image src="/orange-calendar.svg" alt="" width={16} height={16} />
          Kanban
        </button>
      </section>

      {viewMode === 'kanban' ? (
        <section className={styles.kanbanBoard}>
          {STATUS_KEYS.map((status) => (
            <div key={status} className={styles.kanbanColumn}>
              <div className={styles.columnHeader}>
                <h2 className={styles.columnTitle}>{columnTitles[status]}</h2>
                <span className={styles.columnCount}>{tasksByStatus[status].length}</span>
              </div>
              <div className={styles.columnTasks}>
                {tasksByStatus[status].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    variant="kanban"
                    activeTaskMenu={activeTaskMenu}
                    setActiveTaskMenu={setActiveTaskMenu}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className={styles.listPanel}>
          <div className={styles.listHeader}>
            <div>
              <h2 className={styles.listTitle}>Mes tâches assignées</h2>
              <p className={styles.listSubtitle}>Par ordre de priorité</p>
            </div>
            <label className={styles.searchField}>
              <span className={styles.srOnly}>Rechercher une tâche</span>
              <input
                type="search"
                placeholder="Rechercher une tâche"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
              <span className={styles.searchIcon}>⌕</span>
            </label>
          </div>

          <div className={styles.listTasks}>
            {filteredTasks.length === 0 && (
              <p className={styles.empty}>Aucune tâche assignée</p>
            )}
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                variant="list"
                activeTaskMenu={activeTaskMenu}
                setActiveTaskMenu={setActiveTaskMenu}
              />
            ))}
          </div>
        </section>
      )}

      {showCreateProject && (
        <ProjectModal
          mode="create"
          onClose={() => setShowCreateProject(false)}
          onSaved={() => {
            setShowCreateProject(false)
            fetchTasks()
          }}
        />
      )}
    </main>
  )
}
//src/app/(main)/projects/page.tsx

'use client'

import { useEffect, useState, useCallback } from 'react'
import { Project, Task } from '@/types'
import styles from '@/styles/projects.module.css'
import ProjectModal from '@/components/modals/ProjectModal'
import Link from 'next/link'

type ProjectWithProgress = Project & {
  _doneTasks: number
  _allTasks: number
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectWithProgress[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateProject, setShowCreateProject] = useState(false)

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      const rawProjects: Project[] = data.data?.projects || []

      // Affiche les projets
      setProjects(
        rawProjects.map((p) => ({
          ...p,
          _doneTasks: 0,
          _allTasks: p._count?.tasks ?? 0,
        }))
      )
      setIsLoading(false)

      // progression en arrière-plan
      const enriched = await Promise.all(
        rawProjects.map(async (project) => {
          try {
            const tasksRes = await fetch(`/api/projects/${project.id}/tasks`)
            const tasksData = await tasksRes.json()
            const tasks: Task[] = tasksData.data?.tasks || []
            return {
              ...project,
              _doneTasks: tasks.filter((t) => t.status === 'DONE').length,
              _allTasks: tasks.length,
            }
          } catch {
            return { ...project, _doneTasks: 0, _allTasks: project._count?.tasks ?? 0 }
          }
        })
      )
      setProjects(enriched)
    } catch {
      console.error('Erreur lors du chargement des projets')
      setIsLoading(false)
    }
  }, [])

    useEffect(() => {
      fetchProjects()
    }, [fetchProjects])

  function getProgression(project: ProjectWithProgress) {
    const total = project._allTasks
    const done = project._doneTasks
    const percent = total > 0 ? Math.round((done / total) * 100) : 0
    return { done, total, percent }
  }

  function getInitials(name: string | null) {
    if (!name) return '?'
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
  }

  if (isLoading) return <p className={styles.loading}>Chargement...</p>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes projets</h1>
          <p className={styles.subtitle}>Gérez vos projets</p>
        </div>
        <button className={styles.createButton} onClick={() => setShowCreateProject(true)}>
          + Créer un projet
        </button>
      </div>

      <div className={styles.grid}>
        {projects.map((project) => {
          const { done, total, percent } = getProgression(project)
          return (
            <Link key={project.id} href={`/projects/${project.id}`} className={styles.card}>
              <p className={styles.cardDesc}>{project.description}</p>
              <div className={styles.progression}>
                <span>Progression</span>
                <span>{percent}%</span>
              </div>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${percent}%` }} />
              </div>
              <p className={styles.taskCount}>{done}/{total} tâches terminées</p>
              <div className={styles.team}>
                <span className={styles.teamLabel}>👥 Équipe ({project.members?.length || 0})</span>
                <div className={styles.avatars}>
                  {project.members?.map((member) => (
                    <span
                      key={member.id}
                      className={styles.avatar}
                      title={member.user.name || member.user.email}
                    >
                      {getInitials(member.user.name)}
                    </span>
                  ))}
                  {project.userRole === 'OWNER' && (
                    <span className={styles.badge}>Propriétaire</span>
                  )}
                  {project.userRole === 'ADMIN' && (
                    <span className={styles.badge}>Admin</span>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {showCreateProject && (
        <ProjectModal
          mode="create"
          onClose={() => setShowCreateProject(false)}
          onSaved={() => {
            setShowCreateProject(false)
            fetchProjects()
          }}
        />
      )}
    </div>
  )
}
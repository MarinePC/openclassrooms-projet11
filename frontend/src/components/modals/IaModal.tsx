//src/components/modals/IaModal.tsx

'use client'

import Image from 'next/image'
import { useState } from 'react'
import styles from '@/styles/ia-modal.module.css'

type GeneratedTask = {
  id: string
  title: string
  description: string
}

type IaModalProps = {
  projectId: string
  onClose: () => void
  onTasksAdded: () => void
}

export default function IaModal({ projectId, onClose, onTasksAdded }: IaModalProps) {
  const [prompt, setPrompt] = useState('')
  const [tasks, setTasks] = useState<GeneratedTask[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  // prompt vers API
  const handleGenerate = async () => {
    if (!prompt.trim()) return
    setError('')
    setIsLoading(true)
    setTasks([])

    try {
      const res = await fetch(`/api/projects/${projectId}/generate-tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Erreur lors de la génération')
        return
      }

      // Ajout id temporaire pour chaque task
      const tasksWithId = data.tasks.map((t: Omit<GeneratedTask, 'id'>, i: number) => ({
        ...t,
        id: `generated-${i}`,
      }))
      setTasks(tasksWithId)
    } catch {
      setError('Erreur de connexion')
    } finally {
      setIsLoading(false)
    }
  }

  // Supp une task
  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  // MAJ task
  const handleUpdate = (id: string, field: 'title' | 'description', value: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    )
  }

  // Sauvegarde les tasks dans le projet
  const handleSave = async () => {
    if (tasks.length === 0) return
    setIsSaving(true)
    setError('')

    try {
      await Promise.all(
        tasks.map((task) =>
          fetch(`/api/projects/${projectId}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: task.title,
              description: task.description,
            }),
          })
        )
      )
      onTasksAdded()
      onClose()
    } catch {
      setError('Erreur lors de la sauvegarde')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            <span className={styles.star}>✦</span>
            {tasks.length > 0 ? 'Vos tâches...' : 'Créer une tâche'}
          </h2>
          <button className={styles.closeButton} onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {/* contenu */}
        <div className={styles.content}>
          {isLoading && (
            <div className={styles.loading}>
              <div className={styles.spinner} />
              <p>Génération en cours...</p>
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          {/* liste des tâches */}
          {tasks.length > 0 && !isLoading && (
            <div className={styles.tasksList}>
              {tasks.map((task) => (
                <div key={task.id} className={styles.taskCard}>
                  {editingId === task.id ? (

                    <div className={styles.editForm}>
                      <input
                        type="text"
                        aria-label="Titre de la tâche"
                        value={task.title}
                        onChange={(e) => handleUpdate(task.id, 'title', e.target.value)}
                        className={styles.editInput}
                        placeholder="Titre"
                      />
                      <textarea
                        aria-label="Description de la tâche"
                        value={task.description}
                        onChange={(e) => handleUpdate(task.id, 'description', e.target.value)}
                        className={styles.editTextarea}
                        placeholder="Description"
                        rows={2}
                      />
                      <button
                        className={styles.doneButton}
                        onClick={() => setEditingId(null)}
                      >
                        Valider
                      </button>
                    </div>
                  ) : (

                    <>
                      <h3 className={styles.taskTitle}>{task.title}</h3>
                      <p className={styles.taskDesc}>{task.description}</p>
                      <div className={styles.taskActions}>
                        <button className={styles.deleteBtn} onClick={() => handleDelete(task.id)}>
                            <Image src="/trash-icone.svg" alt="" width={14} height={14} />
                            Supprimer
                        </button>
                            <span className={styles.divider}>|</span>
                        <button className={styles.editBtn} onClick={() => setEditingId(task.id)}>
                            <Image src="/pen-icone.svg" alt="" width={14} height={14} />
                            Modifier
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              <button
                className={styles.saveButton}
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Ajout en cours...' : '+ Ajouter les tâches'}
              </button>
            </div>
          )}
        </div>

        {/* barre de prompt */}
        <div className={styles.promptBar}>
          <div className={styles.promptPill}>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="Décrivez les tâches que vous souhaitez ajouter..."
              className={styles.promptInput}
              disabled={isLoading}
            />
            <button
                className={styles.sendButton}
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                aria-label="Générer"
            >
                <Image
                    src="/AIbutton.svg"
                    alt=""
                    width={24}
                    height={24}
                    className={styles.sendIcon}
                />
            </button>
          </div>
        </div>

      </div>  
    </div>    
  )
}
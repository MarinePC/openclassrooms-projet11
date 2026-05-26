//src/components/modals/TaskModal.tsx

'use client'

import { useRef, useState } from 'react'
import { Task, ProjectMember, TaskStatus } from '@/types'
import styles from '@/styles/task-modal.module.css'

type TaskModalProps = {
  projectId: string
  mode: 'create' | 'edit'
  task?: Task
  members: ProjectMember[]
  onClose: () => void
  onSaved: () => void
}

const STATUS_OPTIONS: { value: TaskStatus; label: string; css: string }[] = [
  { value: 'TODO', label: 'À faire', css: 'todo' },
  { value: 'IN_PROGRESS', label: 'En cours', css: 'inProgress' },
  { value: 'DONE', label: 'Terminée', css: 'done' },
]

export default function TaskModal({
  projectId,
  mode,
  task,
  members,
  onClose,
  onSaved,
}: TaskModalProps) {
  const dateInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(task?.title || '')
  const [description, setDescription] = useState(task?.description || '')
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.split('T')[0] : ''
  )
  const [status, setStatus] = useState<TaskStatus>(task?.status || 'TODO')
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    task?.assignees?.map((a) => a.user.id) || []
  )
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const isValid = title.trim() !== '' && description.trim() !== '' && dueDate !== ''

  const formattedDueDate = dueDate
    ? new Date(`${dueDate}T00:00:00`).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
      })
    : ''

  const openDatePicker = () => {
    const input = dateInputRef.current
    if (!input) return
    if (typeof input.showPicker === 'function') {
      input.showPicker()
    } else {
      input.click()
    }
  }

  const toggleAssignee = (userId: string) => {
    setAssigneeIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSubmit = async () => {
    if (!isValid) return
    setIsLoading(true)
    setError('')

    const body = {
      title,
      description,
      dueDate: new Date(`${dueDate}T00:00:00`).toISOString(),
      status,
      assigneeIds,
    }

    try {
      const url =
        mode === 'create'
          ? `/api/projects/${projectId}/tasks`
          : `/api/projects/${projectId}/tasks/${task?.id}`

      const res = await fetch(url, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.message || 'Une erreur est survenue')
        return
      }

      onSaved()
      onClose()
    } catch {
      setError('Erreur de connexion')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        <div className={styles.header}>
          <h2 className={styles.title}>
            {mode === 'create' ? 'Créer une tâche' : 'Modifier'}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className={styles.form}>

          {/* titre */}
          <div className={styles.field}>
            <label htmlFor="task-title" className={styles.label}>
              Titre{mode === 'create' && '*'}
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={mode === 'edit' ? task?.title : ''}
              className={styles.input}
            />
          </div>

          {/* descrip */}
          <div className={styles.field}>
            <label htmlFor="task-desc" className={styles.label}>
              Description{mode === 'create' && '*'}
            </label>
            <textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={mode === 'edit' ? task?.description || '' : ''}
              className={styles.textarea}
              rows={3}
            />
          </div>

          {/* échéance */}
          <div className={styles.field}>
            <label htmlFor="task-duedate" className={styles.label}>
              Échéance{mode === 'create' && '*'}
            </label>
            <div
              id="task-duedate"
              className={styles.dateField}
              onClick={openDatePicker}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openDatePicker()
                }
              }}
            >
              <span className={styles.dateValue}>{formattedDueDate}</span>
              <img src="/calendar.svg" alt="" aria-hidden="true" className={styles.calendarIcon} />
              <input
                ref={dateInputRef}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={styles.dateNativeInput}
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* assign */}
          <div className={styles.field}>
            <label htmlFor="task-assignees" className={styles.label}>
              Assigné à :
            </label>
            <div className={styles.assigneesWrapper}>
              <button
                id="task-assignees"
                type="button"
                className={styles.assigneesDropdown}
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
              >
                <p className={styles.assigneesHint}>
                  {assigneeIds.length === 0
                    ? 'Choisir un ou plusieurs collaborateurs'
                    : `${assigneeIds.length} collaborateur${assigneeIds.length > 1 ? 's' : ''}`}
                </p>
                <img
                  src="/arrow-icone.svg"
                  alt=""
                  aria-hidden="true"
                  className={`${styles.arrowIcon} ${isDropdownOpen ? styles.arrowOpen : ''}`}
                />
              </button>

              {isDropdownOpen && (
                <div className={styles.assigneesList}>
                  {members.map((member) => (
                    <label key={member.id} className={styles.assigneeItem}>
                      <input
                        type="checkbox"
                        checked={assigneeIds.includes(member.user.id)}
                        onChange={() => toggleAssignee(member.user.id)}
                      />
                      <span>{member.user.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* statut */}
          <fieldset className={styles.field} style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className={styles.label}>Statut :</legend>
            <div className={styles.statusOptions}>
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`${styles.statusBtn} ${styles[opt.css]} ${
                    status === opt.value ? styles.statusBtnActive : ''
                  }`}
                  onClick={() => setStatus(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="button"
            className={styles.submitButton}
            onClick={handleSubmit}
            disabled={!isValid || isLoading}
          >
            {isLoading
              ? 'Enregistrement...'
              : mode === 'create'
              ? '+ Ajouter une tâche'
              : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  )
}
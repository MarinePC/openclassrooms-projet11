//src/components/modals/ProjectModal.tsx

'use client'

import { useState, useEffect } from 'react'
import { Project, User } from '@/types'
import styles from '@/styles/project-modal.module.css'

type ProjectModalProps = {
  mode: 'create' | 'edit'
  project?: Project
  onClose: () => void
  onSaved: () => void
}

export default function ProjectModal({
  mode,
  project,
  onClose,
  onSaved,
}: ProjectModalProps) {
  const [name, setName] = useState(project?.name || '')
  const [description, setDescription] = useState(project?.description || '')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [selectedUsers, setSelectedUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const isValid = name.trim() !== '' && description.trim() !== ''

  useEffect(() => {
    if (!isDropdownOpen || allUsers.length > 0) return

    async function fetchUsers() {
      try {
        const res = await fetch('/api/users/search?query=example')
        const data = await res.json()
        setAllUsers(data.data?.users || [])
      } catch {
        console.error('Erreur chargement utilisateurs')
      }
    }
    fetchUsers()
  }, [isDropdownOpen, allUsers.length])

  const toggleUser = (user: User) => {
    setSelectedUsers((prev) =>
      prev.find((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user]
    )
  }

  const handleSubmit = async () => {
    if (!isValid) return
    setIsLoading(true)
    setError('')

    try {
      if (mode === 'create') {
        const res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.message || 'Erreur lors de la création')
          return
        }

        const projectId = data.data?.project?.id
        if (projectId && selectedUsers.length > 0) {
          await Promise.all(
            selectedUsers.map((user) =>
              fetch(`/api/projects/${projectId}/contributors`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, role: 'CONTRIBUTOR' }),
              })
            )
          )
        }
      } else {
        const res = await fetch(`/api/projects/${project?.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.message || 'Erreur lors de la modification')
          return
        }

        if (selectedUsers.length > 0) {
          await Promise.all(
            selectedUsers.map((user) =>
              fetch(`/api/projects/${project?.id}/contributors`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, role: 'CONTRIBUTOR' }),
              })
            )
          )
        }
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
            {mode === 'create' ? 'Créer un projet' : 'Modifier un projet'}
          </h2>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        <div className={styles.form}>

          <div className={styles.field}>
            <label className={styles.label}>Titre*</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Description*</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
              rows={3}
            />
          </div>

          {mode === 'edit' && project?.members && project.members.length > 0 && (
            <div className={styles.field}>
              <label className={styles.label}>Contributeurs actuels</label>
              <div className={styles.existingMembers}>
                {project.members.map((member) => (
                  <span key={member.id} className={styles.memberTag}>
                    {member.user.name || member.user.email}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label}>
              {mode === 'edit' ? 'Ajouter des contributeurs' : 'Contributeurs'}
            </label>

            <div className={styles.assigneesWrapper}>
              <button
                type="button"
                className={styles.assigneesDropdown}
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
              >
                <p className={styles.assigneesHint}>
                  {selectedUsers.length === 0
                    ? 'Choisir un ou plusieurs collaborateurs'
                    : `${selectedUsers.length} collaborateur${selectedUsers.length > 1 ? 's' : ''}`}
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
                  {allUsers.length === 0 ? (
                    <p className={styles.searching}>Chargement...</p>
                  ) : (
                    allUsers.map((user) => (
                      <label key={user.id} className={styles.assigneeItem}>
                        <input
                          type="checkbox"
                          checked={selectedUsers.some((u) => u.id === user.id)}
                          onChange={() => toggleUser(user)}
                        />
                        <span>{user.name || user.email}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>

            {selectedUsers.length > 0 && (
              <div className={styles.emailTags}>
                {selectedUsers.map((user) => (
                  <span key={user.id} className={styles.emailTag}>
                    {user.name || user.email}
                    <button
                      type="button"
                      onClick={() => toggleUser(user)}
                      className={styles.removeTag}
                      aria-label={`Retirer ${user.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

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
              ? 'Ajouter un projet'
              : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  )
}
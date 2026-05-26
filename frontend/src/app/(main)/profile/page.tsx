//src/app/(main)/profile/page.tsx

'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import styles from '@/styles/profile.module.css'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setIsLoading(true)

    const fullName = [firstName, lastName].filter(Boolean).join(' ')

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(fullName ? { name: fullName } : {}),
          ...(email ? { email } : {}),
          ...(password ? { password } : {}),
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Une erreur est survenue')
      } else {
        setSuccess(true)
        setPassword('')
        await refreshUser()
      }
    } catch {
      setError('Erreur de connexion au serveur')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h1 className={styles.title}>Mon compte</h1>
          <p className={styles.subtitle}>{user?.name}</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="lastName" className={styles.label}>Nom</label>
            <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="ton nom" className={styles.input} />
          </div>

          <div className={styles.field}>
            <label htmlFor="firstName" className={styles.label}>Prénom</label>
            <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="ton prénom" className={styles.input} />
          </div>

          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" className={styles.input} />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Mot de passe</label>
            <input id="password" type="password" value={password} onFocus={() => setPassword('')} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" className={styles.input} />
          </div>

          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.successMsg}>Informations mises à jour ✓</p>}

          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? 'Enregistrement...' : 'Modifier les informations'}
          </button>
        </form>
      </div>
    </div>
  )
}
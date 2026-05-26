//src/app/(auth)/register/page.tsx

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import styles from '@/styles/auth.module.css'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message)
        return
      }

      router.push('/login')
    } catch {
      setError('Erreur de connexion au serveur')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.leftPanel}>
          <Image
            src="/logo-orange.svg"
            alt="Abricot"
            width={253}
            height={32}
            className={styles.logo}
            priority
          />

          <div className={styles.formWrapper}>
            <h1 className={styles.title}>Inscription</h1>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                  required
                  autoComplete="email"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  required
                  autoComplete="new-password"
                />
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <button type="submit" className={styles.button} disabled={isLoading}>
                {isLoading ? 'Inscription...' : "S'inscrire"}
              </button>
            </form>
          </div>

          <p className={styles.switchAuth}>
            Déjà inscrit ?{' '}
            <Link href="/login" className={styles.switchLink}>
              Se connecter
            </Link>
          </p>
        </div>

        <div 
          className={styles.imagePanel} 
          style={{ backgroundImage: "url('/img-signin.svg')" }}
          aria-hidden="true" 
        />
      </section>
    </main>
  )
}
//src/app/(auth)/login/page.tsx

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import styles from '@/styles/auth.module.css'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    const errorMessage = await login(email, password)

    if (errorMessage) {
      setError(errorMessage)
      setIsLoading(false)
    } else {
      router.push('/dashboard')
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
            <h1 className={styles.title}>Connexion</h1>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={styles.input}
                  required
                  autoComplete="email"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>
                  Mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={styles.input}
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <button
                type="submit"
                className={styles.button}
                disabled={isLoading}
              >
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </button>

              <Link href="#" className={styles.forgotPassword}>
                Mot de passe oublié?
              </Link>
            </form>
          </div>

          <p className={styles.switchAuth}>
            Pas encore de compte ?{' '}
            <Link href="/register" className={styles.switchLink}>
              Créer un compte
            </Link>
          </p>
        </div>

        <div className={styles.imagePanel} aria-hidden="true" />
      </section>
    </main>
  )
}
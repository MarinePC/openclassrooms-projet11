import Link from 'next/link'
import styles from '@/styles/not-found.module.css'

export default function NotFound() {
  return (
    <div className={styles.page}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.message}> Oups ! Cette page n'existe pas...</p>
      <Link href="/dashboard" className={styles.link}>
        Retour au tableau de bord
      </Link>
    </div>
  )
}
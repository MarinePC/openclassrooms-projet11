//src/components/layout/footer.tsx


import Link from 'next/link'
import Image from 'next/image'
import styles from '../../styles/footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Abricot - Retour à l'accueil">
          <Image
            src="/logo-black.svg"
            alt=""
            width={101}
            height={13}
          />
        </Link>
        <p className={styles.copyright}>Abricot 2025</p>
      </div>
    </footer>
  )
}
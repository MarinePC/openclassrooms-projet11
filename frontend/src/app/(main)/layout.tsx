//src/app/(main)/layout.tsx

import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'
import styles from '../../styles/layout.module.css'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.wrapper}>
      <a href="#main-content" className={styles.skipLink}>
        Aller au contenu principal
      </a>
      <Header />
      <div id="main-content" className={styles.main}>
        {children}
      </div>
      <Footer />
    </div>
  )
}
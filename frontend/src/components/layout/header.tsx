//src/components/layout/header.tsx

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import styles from '../../styles/header.module.css'

const navItems = [
  {
    label: 'Tableau de bord',
    href: '/dashboard',
    icon: '/orangedashboard-logo.svg',
    iconWidth: 24,
    iconHeight: 24,
    isActive: (pathname: string) => pathname === '/dashboard',
  },
  {
    label: 'Projets',
    href: '/projects',
    icon: '/orangefolder-logo.svg',
    iconWidth: 29,
    iconHeight: 23,
    isActive: (pathname: string) => pathname.startsWith('/projects'),
  },
]

function getInitials(name: string | null): string {
  if (!name) return '?'
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function Header() {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>

        <Link href="/" className={styles.logo}>
          <Image
            src="/logo-orange.svg"
            alt="Abricot"
            width={147}
            height={19}
            priority
          />
        </Link>

        <nav className={styles.nav} aria-label="Navigation principale">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive(pathname) ? 'page' : undefined}
              className={`${styles.navLink} ${item.isActive(pathname) ? styles.active : ''}`}
            >
              <Image
                src={item.icon}
                alt=""
                width={item.iconWidth}
                height={item.iconHeight}
                className={styles.navIcon}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <Link 
          href="/profile" 
          className={`${styles.avatar} ${pathname === '/profile' ? styles.avatarActive : ''}`}
          aria-label="Mon compte"
        >
          {getInitials(user?.name ?? null)}
        </Link>

      </div>
    </header>
  )
}
'use client'

import { ReactNode, useState } from 'react'
import { BottomNav } from './BottomNav'
import { HamburgerMenu } from './HamburgerMenu'
import { usePathname } from 'next/navigation'

interface LayoutProps {
  children: ReactNode
}

// Pages that DON'T show the bottom nav
const NO_NAV_PATHS = ['/auth/login', '/auth/register']

export function Layout({ children }: LayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const showNav = !NO_NAV_PATHS.includes(pathname)

  return (
    <div className="min-h-screen bg-bg flex flex-col max-w-lg mx-auto relative">
      <main className={showNav ? 'pb-nav' : ''}>
        {children}
      </main>

      {showNav && (
        <>
          {/* Override menu tab to open hamburger */}
          <BottomNav />
          <HamburgerMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        </>
      )}
    </div>
  )
}

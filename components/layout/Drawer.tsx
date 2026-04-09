'use client'
import type { ReactNode } from 'react'

interface DrawerProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}

export function Drawer({ open, onClose, children }: DrawerProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-bg-overlay transition-opacity duration-250"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'all' : 'none' }}
      />

      {/* Panel */}
      <div
        className="fixed top-0 left-0 h-screen z-50 bg-bg-panel transition-transform duration-[280ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={{ transform: open ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        {children}
      </div>
    </>
  )
}

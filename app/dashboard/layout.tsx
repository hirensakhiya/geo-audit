import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard — GEO Audit',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex h-screen bg-bg-base overflow-hidden">{children}</div>
}

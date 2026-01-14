import { ReactNode } from 'react'
import Sidebar from './Sidebar'

interface DashboardLayoutProps {
  children: ReactNode
  restaurantName: string
}

export default function DashboardLayout({ children, restaurantName }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Sidebar restaurantName={restaurantName} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

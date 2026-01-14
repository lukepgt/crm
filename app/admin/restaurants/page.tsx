import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import DashboardLayout from '@/app/components/DashboardLayout'
import AdminUsersTable from '@/app/components/AdminUsersTable'

export default async function AdminRestaurantsPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const adminUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { email: true },
  })

  const adminEmail = 'luke.prof@outlook.com'
  const normalizedEmail = adminUser?.email?.trim().toLowerCase()

  if (!normalizedEmail || normalizedEmail !== adminEmail) {
    redirect('/dashboard')
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      Restaurant: {
        select: {
          name: true,
        },
      },
    },
  })

  return (
    <DashboardLayout restaurantName="Admin">
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">All Users</h2>
            <p className="text-slate-600">Platform users and their restaurant</p>
          </div>
          <div className="text-sm text-slate-500">
            Total: {users.length}
          </div>
        </div>

        <AdminUsersTable
          users={users.map((user) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            restaurantId: user.restaurantId,
            restaurantName: user.Restaurant?.name || null,
            createdAt: user.createdAt.toISOString(),
            lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
            isSuspended: user.isSuspended,
          }))}
        />
      </div>
    </DashboardLayout>
  )
}

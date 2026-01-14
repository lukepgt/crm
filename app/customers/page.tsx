import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import DashboardLayout from '@/app/components/DashboardLayout'
import DateRangeFilter from '@/app/components/DateRangeFilter'
import CustomerSort from '@/app/components/CustomerSort'
import { getDateRange } from '@/lib/dateUtils'

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: { period?: string; sort?: string }
}) {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const { restaurantId } = session

  // Get date range for filtering
  const { startDate, endDate } = getDateRange(searchParams.period || null)

  // Create date filter for queries
  const dateFilter = startDate
    ? {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    }
    : {}

  const sortParam = searchParams.sort || 'booking_newest'

  const orderBy = (() => {
    switch (sortParam) {
      case 'booking_oldest':
        return { createdAt: 'asc' as const }
      case 'name_asc':
        return { name: 'asc' as const }
      case 'name_desc':
        return { name: 'desc' as const }
      case 'visits_desc':
        return { visitCount: 'desc' as const }
      case 'visits_asc':
        return { visitCount: 'asc' as const }
      case 'spend_desc':
        return { totalSpend: 'desc' as const }
      case 'spend_asc':
        return { totalSpend: 'asc' as const }
      default:
        return { createdAt: 'desc' as const }
    }
  })()

  const [customers, restaurant] = await Promise.all([
    prisma.customer.findMany({
      where: { restaurantId, ...dateFilter },
      orderBy,
    }),
    prisma.restaurant.findUnique({ where: { id: restaurantId } }),
  ])

  return (
    <DashboardLayout restaurantName={restaurant?.name || 'Restaurant'}>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Customers</h2>
            <p className="text-slate-600">Manage and view all your customer information</p>
          </div>
          <div className="flex items-center gap-3">
            <DateRangeFilter />
            <CustomerSort />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Total People
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Phone
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Visits
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Total Spend
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                        <p className="text-slate-900 font-medium mb-1">No customers yet</p>
                        <p className="text-slate-500 text-sm">Orders from webhooks and bookings will create customers automatically</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mr-3">
                            <span className="text-blue-700 font-semibold text-sm">
                              {customer.name ? customer.name.charAt(0).toUpperCase() : '?'}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-slate-900">{customer.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {customer.totalPeople}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {customer.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {customer.email || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${customer.status === 'VIP'
                            ? 'bg-purple-100 text-purple-700 border border-purple-200'
                            : customer.status === 'REGULAR'
                              ? 'bg-blue-100 text-blue-700 border border-blue-200'
                              : 'bg-green-100 text-green-700 border border-green-200'
                            }`}
                        >
                          {customer.status === 'VIP' && (
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          )}
                          {customer.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-slate-900">{customer.visitCount}</span>
                        <span className="text-xs text-slate-500 ml-1">visits</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-slate-900">£{customer.totalSpend.toFixed(2)}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

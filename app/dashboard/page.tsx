import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import DashboardLayout from '@/app/components/DashboardLayout'
import DateRangeFilter from '@/app/components/DateRangeFilter'
import BookingDayPicker from '@/app/components/BookingDayPicker'
import HourlyBookingChart from '@/app/components/HourlyBookingChart'
import UpcomingBookings from '@/app/components/UpcomingBookings'
import { getDateRange } from '@/lib/dateUtils'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { period?: string; day?: string }
}) {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const { restaurantId } = session

  const getLocalDateInputValue = (date: Date) => {
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const selectedDay = searchParams.day || getLocalDateInputValue(new Date())
  const selectedDayStart = new Date(`${selectedDay}T00:00:00`)
  const selectedDayEnd = new Date(`${selectedDay}T23:59:59.999`)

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

  const [
    totalCustomersAggregate,
    totalBookings,
    totalOrders,
    orderStats,
    newCustomers,
    regularCustomers,
    vipCustomers,
    hourlyBookings,
    restaurant,
    upcomingBookings,
  ] = await Promise.all([
    prisma.booking.aggregate({
      where: {
        restaurantId,
        ...(startDate
          ? {
            bookingDate: {
              gte: startDate,
              lte: endDate,
            },
          }
          : {}),
      },
      _sum: { numberOfPeople: true },
    }),
    prisma.booking.count({
      where: {
        restaurantId,
        ...(startDate
          ? {
            bookingDate: {
              gte: startDate,
              lte: endDate,
            },
          }
          : {}),
      },
    }),
    prisma.order.count({ where: { restaurantId, ...dateFilter } }),
    prisma.order.aggregate({
      where: { restaurantId, ...dateFilter },
      _sum: { amount: true },
    }),
    prisma.customer.count({ where: { restaurantId, status: 'NEW', ...dateFilter } }),
    prisma.customer.count({ where: { restaurantId, status: 'REGULAR', ...dateFilter } }),
    prisma.customer.count({ where: { restaurantId, status: 'VIP', ...dateFilter } }),
    prisma.booking.findMany({
      where: {
        restaurantId,
        bookingDate: {
          gte: selectedDayStart,
          lte: selectedDayEnd,
        },
      },
      select: { bookingTime: true },
    }),
    prisma.restaurant.findUnique({ where: { id: restaurantId } }),
    prisma.booking.findMany({
      where: {
        restaurantId,
        bookingDate: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
      orderBy: [
        { bookingDate: 'asc' },
        { bookingTime: 'asc' },
      ],
      take: 5,
    }),
  ])

  const hourlyBookingCounts = Array.from({ length: 24 }, () => 0)
  for (const booking of hourlyBookings) {
    const hour = Number.parseInt(booking.bookingTime.split(':')[0], 10)
    if (!Number.isNaN(hour) && hour >= 0 && hour <= 23) {
      hourlyBookingCounts[hour] += 1
    }
  }

  const displayHours = [...Array.from({ length: 15 }, (_, index) => index + 9), 0]
  const hourlyBookingData = displayHours.map((hour) => ({
    hour,
    count: hourlyBookingCounts[hour],
  }))
  const totalRevenue = orderStats._sum.amount || 0
  const totalCustomers = totalCustomersAggregate._sum.numberOfPeople || 0

  return (
    <DashboardLayout restaurantName={restaurant?.name || 'Restaurant'}>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h2>
            <p className="text-slate-600">Overview of your restaurant's performance</p>
          </div>
          <DateRangeFilter />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Total Customers</div>
            <div className="text-3xl font-bold text-slate-900">{totalCustomers}</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Total Bookings</div>
            <div className="text-3xl font-bold text-slate-900">{totalBookings}</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-violet-50 flex items-center justify-center">
                <svg className="w-6 h-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Total Revenue</div>
            <div className="text-3xl font-bold text-slate-900">£{totalRevenue.toFixed(2)}</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Average Booking</div>
            <div className="text-3xl font-bold text-slate-900">
              £{totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Booking Volume by Hour</h3>
              <p className="text-sm text-slate-500">Based on booked times for the selected day</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs text-slate-500 font-medium">Bookings</div>
              <BookingDayPicker defaultDay={selectedDay} />
            </div>
          </div>
          <HourlyBookingChart data={hourlyBookingData} />
        </div>

        <div className="mb-8">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Customer Segments</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-sm font-semibold text-green-700 mb-2">New Customers</div>
              <div className="text-4xl font-bold text-green-900">{newCustomers}</div>
              <div className="text-xs text-green-600 mt-2">1 visit</div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-sm font-semibold text-blue-700 mb-2">Repeat Customers</div>
              <div className="text-4xl font-bold text-blue-900">{regularCustomers}</div>
              <div className="text-xs text-blue-600 mt-2">2-5 visits</div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-xl border border-purple-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
              </div>
              <div className="text-sm font-semibold text-purple-700 mb-2">Regulars</div>
              <div className="text-4xl font-bold text-purple-900">{vipCustomers}</div>
              <div className="text-xs text-purple-600 mt-2">6+ visits or £300+ spend</div>
            </div>
          </div>
        </div>

        <UpcomingBookings
          bookings={upcomingBookings.map((booking) => ({
            ...booking,
            bookingDate: booking.bookingDate.toISOString(),
          }))}
        />
      </div>
    </DashboardLayout>
  )
}

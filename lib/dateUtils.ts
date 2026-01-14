export function getDateRange(period: string | null): { startDate: Date | null; endDate: Date } {
  const now = new Date()
  const endDate = now

  switch (period) {
    case 'today': {
      const startDate = new Date(now.setHours(0, 0, 0, 0))
      return { startDate, endDate: new Date() }
    }
    case 'yesterday': {
      const yesterday = new Date(now)
      yesterday.setDate(yesterday.getDate() - 1)
      const startDate = new Date(yesterday.setHours(0, 0, 0, 0))
      const endDate = new Date(yesterday.setHours(23, 59, 59, 999))
      return { startDate, endDate }
    }
    case 'last7days': {
      const startDate = new Date(now)
      startDate.setDate(startDate.getDate() - 7)
      return { startDate, endDate: new Date() }
    }
    case 'last30days': {
      const startDate = new Date(now)
      startDate.setDate(startDate.getDate() - 30)
      return { startDate, endDate: new Date() }
    }
    case 'thisweek': {
      const startDate = new Date(now)
      const day = startDate.getDay()
      const diff = startDate.getDate() - day + (day === 0 ? -6 : 1) // Monday as first day
      startDate.setDate(diff)
      startDate.setHours(0, 0, 0, 0)
      return { startDate, endDate: new Date() }
    }
    case 'lastweek': {
      const startDate = new Date(now)
      const day = startDate.getDay()
      const diff = startDate.getDate() - day + (day === 0 ? -6 : 1) - 7
      startDate.setDate(diff)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + 6)
      endDate.setHours(23, 59, 59, 999)
      return { startDate, endDate }
    }
    case 'thismonth': {
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      return { startDate, endDate: new Date() }
    }
    case 'lastmonth': {
      const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999)
      return { startDate, endDate }
    }
    case 'last3months': {
      const startDate = new Date(now)
      startDate.setMonth(startDate.getMonth() - 3)
      return { startDate, endDate: new Date() }
    }
    case 'last6months': {
      const startDate = new Date(now)
      startDate.setMonth(startDate.getMonth() - 6)
      return { startDate, endDate: new Date() }
    }
    case 'thisyear': {
      const startDate = new Date(now.getFullYear(), 0, 1)
      return { startDate, endDate: new Date() }
    }
    default:
      return { startDate: null, endDate: new Date() }
  }
}

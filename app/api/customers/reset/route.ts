import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.automationLog.deleteMany({
      where: { restaurantId: session.restaurantId },
    })
    await prisma.booking.deleteMany({
      where: { restaurantId: session.restaurantId },
    })
    await prisma.order.deleteMany({
      where: { restaurantId: session.restaurantId },
    })
    await prisma.customer.deleteMany({
      where: { restaurantId: session.restaurantId },
    })
    await prisma.table.deleteMany({
      where: { restaurantId: session.restaurantId },
    })

    revalidatePath('/dashboard')
    revalidatePath('/customers')
    revalidatePath('/bookings')
    revalidatePath('/availability')
    revalidatePath('/settings')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Reset customers error:', error)
    return NextResponse.json({ error: 'Failed to reset customers' }, { status: 500 })
  }
}

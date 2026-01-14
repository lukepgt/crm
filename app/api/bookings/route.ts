import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import cuid from 'cuid'

// GET - Fetch bookings for a specific date
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')

    if (!date) {
      return NextResponse.json({ error: 'Date parameter required' }, { status: 400 })
    }

    const startDate = new Date(date)
    startDate.setHours(0, 0, 0, 0)

    const endDate = new Date(date)
    endDate.setHours(23, 59, 59, 999)

    const bookings = await prisma.booking.findMany({
      where: {
        restaurantId: session.restaurantId,
        bookingDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        bookingTime: 'asc',
      },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Fetch bookings error:', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

// POST - Create new booking
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      firstName,
      lastName,
      phone,
      email,
      numberOfPeople,
      bookingDate,
      bookingTime,
      tableNumber,
      specialEvent,
      notes,
    } = body

    if (!firstName || !lastName || !numberOfPeople || !bookingDate || !bookingTime) {
      return NextResponse.json(
        { error: 'First name, last name, number of people, date, and time are required' },
        { status: 400 }
      )
    }

    // Check if table is available if tableNumber is provided
    if (tableNumber) {
      const bookingDateObj = new Date(bookingDate)
      const startDate = new Date(bookingDateObj)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(bookingDateObj)
      endDate.setHours(23, 59, 59, 999)

      // Check for existing bookings at the same table on the same day
      const existingBookings = await prisma.booking.findMany({
        where: {
          restaurantId: session.restaurantId,
          tableNumber,
          bookingDate: {
            gte: startDate,
            lte: endDate,
          },
          status: {
            in: ['CONFIRMED', 'COMPLETED'],
          },
        },
      })

      // Check if any existing booking conflicts with the requested time
      // Assume each booking lasts 2 hours
      const requestedTimeMinutes = parseInt(bookingTime.split(':')[0]) * 60 + parseInt(bookingTime.split(':')[1])

      for (const existing of existingBookings) {
        const existingTimeMinutes = parseInt(existing.bookingTime.split(':')[0]) * 60 + parseInt(existing.bookingTime.split(':')[1])
        const timeDiff = Math.abs(requestedTimeMinutes - existingTimeMinutes)

        // If bookings are within 2 hours of each other, consider it a conflict
        if (timeDiff < 120) {
          return NextResponse.json(
            { error: `Table ${tableNumber} is already booked at ${existing.bookingTime}` },
            { status: 409 }
          )
        }
      }
    }

    // Find or create customer - identify by phone first, then email as fallback
    let customerId: string | null = null
    let existingCustomer = null

    if (phone) {
      existingCustomer = await prisma.customer.findFirst({
        where: {
          restaurantId: session.restaurantId,
          phone,
        },
      })
    } else if (email) {
      existingCustomer = await prisma.customer.findFirst({
        where: {
          restaurantId: session.restaurantId,
          email,
        },
      })
    }

    if (existingCustomer) {
      await prisma.customer.update({
        where: { id: existingCustomer.id },
        data: {
          totalPeople: { increment: parseInt(numberOfPeople) },
          visitCount: { increment: 1 },
          ...(phone && !existingCustomer.phone ? { phone } : {}),
          ...(email && !existingCustomer.email ? { email } : {}),
          ...(existingCustomer.name ? {} : { name: firstName }),
          updatedAt: new Date(),
        },
      })
      customerId = existingCustomer.id
    } else {
      const newCustomer = await prisma.customer.create({
        data: {
          id: cuid(),
          restaurantId: session.restaurantId,
          name: firstName,
          phone: phone || null,
          email: email || null,
          totalPeople: parseInt(numberOfPeople),
          visitCount: 1,
          status: 'NEW',
          updatedAt: new Date(),
        },
      })
      customerId = newCustomer.id
    }


    const booking = await prisma.booking.create({
      data: {
        id: cuid(),
        restaurantId: session.restaurantId,
        firstName,
        lastName,
        phone: phone || null,
        email: email || null,
        numberOfPeople: parseInt(numberOfPeople),
        bookingDate: new Date(bookingDate),
        bookingTime,
        tableNumber: tableNumber || null,
        specialEvent: specialEvent || null,
        notes: notes || null,
        updatedAt: new Date(),
      },
    })

    revalidatePath('/dashboard')
    revalidatePath('/customers')
    revalidatePath('/bookings')

    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    console.error('Create booking error:', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}

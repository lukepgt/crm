import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const bookingId = params.id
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

    const existingBooking = await prisma.booking.findUnique({
      where: { id: bookingId },
    })

    if (!existingBooking || existingBooking.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const normalizedTableNumber = tableNumber || null
    const bookingDateObj = new Date(bookingDate)

    if (normalizedTableNumber) {
      const startDate = new Date(bookingDateObj)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(bookingDateObj)
      endDate.setHours(23, 59, 59, 999)

      const existingBookings = await prisma.booking.findMany({
        where: {
          restaurantId: session.restaurantId,
          id: { not: bookingId },
          tableNumber: normalizedTableNumber,
          bookingDate: {
            gte: startDate,
            lte: endDate,
          },
          status: {
            in: ['CONFIRMED', 'COMPLETED'],
          },
        },
      })

      const requestedTimeMinutes = parseInt(bookingTime.split(':')[0]) * 60 + parseInt(bookingTime.split(':')[1])

      for (const existing of existingBookings) {
        const existingTimeMinutes = parseInt(existing.bookingTime.split(':')[0]) * 60 + parseInt(existing.bookingTime.split(':')[1])
        const timeDiff = Math.abs(requestedTimeMinutes - existingTimeMinutes)

        if (timeDiff < 120) {
          return NextResponse.json(
            { error: `Table ${normalizedTableNumber} is already booked at ${existing.bookingTime}` },
            { status: 409 }
          )
        }
      }
    }

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        firstName,
        lastName,
        phone: phone || null,
        email: email || null,
        numberOfPeople: parseInt(numberOfPeople),
        bookingDate: bookingDateObj,
        bookingTime,
        tableNumber: normalizedTableNumber,
        specialEvent: specialEvent || null,
        notes: notes || null,
        updatedAt: new Date(),
      },
    })

    revalidatePath('/dashboard')
    revalidatePath('/customers')
    revalidatePath('/bookings')

    return NextResponse.json({ booking }, { status: 200 })
  } catch (error) {
    console.error('Update booking error:', error)
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
  }
}

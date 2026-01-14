import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const tables = await prisma.table.findMany({
      where: { restaurantId: session.restaurantId },
      orderBy: { number: 'asc' },
    })

    return NextResponse.json({ tables })
  } catch (error) {
    console.error('Fetch tables error:', error)
    return NextResponse.json({ error: 'Failed to fetch tables' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { number } = body

    if (!number || typeof number !== 'string') {
      return NextResponse.json({ error: 'Table number is required' }, { status: 400 })
    }

    const trimmedNumber = number.trim()
    if (!trimmedNumber) {
      return NextResponse.json({ error: 'Table number is required' }, { status: 400 })
    }

    const existing = await prisma.table.findFirst({
      where: {
        restaurantId: session.restaurantId,
        number: trimmedNumber,
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Table already exists' }, { status: 409 })
    }

    const table = await prisma.table.create({
      data: {
        restaurantId: session.restaurantId,
        number: trimmedNumber,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({ table }, { status: 201 })
  } catch (error) {
    console.error('Create table error:', error)
    return NextResponse.json({ error: 'Failed to create table' }, { status: 500 })
  }
}

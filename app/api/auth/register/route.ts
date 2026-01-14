import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, createSession } from '@/lib/auth'
import cuid from 'cuid'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, restaurantName } = await request.json()

    if (!email || !password || !name || !restaurantName) {
      return NextResponse.json(
        { error: 'Email, password, name, and restaurant name are required' },
        { status: 400 }
      )
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    const restaurant = await prisma.restaurant.create({
      data: {
        id: cuid(),
        name: restaurantName,
        updatedAt: new Date(),
      },
    })

    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        id: cuid(),
        email,
        passwordHash,
        name,
        restaurantId: restaurant.id,
        updatedAt: new Date(),
      },
    })

    await createSession(user.id, restaurant.id, user.email)

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        restaurantId: user.restaurantId,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    )
  }
}

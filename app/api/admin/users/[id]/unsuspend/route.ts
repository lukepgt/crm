import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    const adminEmail = 'luke.prof@outlook.com'
    const sessionEmail = session?.email?.trim().toLowerCase()

    if (!session || sessionEmail !== adminEmail) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    await prisma.user.update({
      where: { id },
      data: { isSuspended: false },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unsuspend user error:', error)
    return NextResponse.json({ error: 'Failed to unsuspend user' }, { status: 500 })
  }
}

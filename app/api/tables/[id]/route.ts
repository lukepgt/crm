import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const table = await prisma.table.findUnique({
      where: { id: params.id },
    })

    if (!table || table.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 })
    }

    await prisma.table.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete table error:', error)
    return NextResponse.json({ error: 'Failed to delete table' }, { status: 500 })
  }
}

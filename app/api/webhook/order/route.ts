import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendReviewRequestSMS } from '@/lib/sms'
import { CustomerStatus } from '@prisma/client'
import cuid from 'cuid'

export async function POST(request: NextRequest) {
  try {
    const { restaurantId, customerPhone, customerEmail, customerName, amount } = await request.json()

    if (!restaurantId || !amount) {
      return NextResponse.json(
        { error: 'Restaurant ID and amount are required' },
        { status: 400 }
      )
    }

    if (!customerPhone && !customerEmail) {
      return NextResponse.json(
        { error: 'Customer phone or email is required' },
        { status: 400 }
      )
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      )
    }

    let customer = await prisma.customer.findFirst({
      where: {
        restaurantId,
        OR: [
          customerPhone ? { phone: customerPhone } : {},
          customerEmail ? { email: customerEmail } : {},
        ].filter(obj => Object.keys(obj).length > 0),
      },
    })

    if (customer) {
      const newVisitCount = customer.visitCount + 1
      const newTotalSpend = customer.totalSpend + amount

      let status: CustomerStatus = CustomerStatus.NEW
      if (newVisitCount === 1) {
        status = CustomerStatus.NEW
      } else if (newVisitCount >= 2 && newVisitCount <= 5) {
        status = CustomerStatus.REGULAR
      } else if (newVisitCount >= 6 || newTotalSpend >= 300) {
        status = CustomerStatus.VIP
      }

      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: {
          visitCount: newVisitCount,
          totalSpend: newTotalSpend,
          status,
          phone: customerPhone || customer.phone,
          email: customerEmail || customer.email,
          name: customerName || customer.name,
        },
      })
    } else {
      customer = await prisma.customer.create({
        data: {
          id: cuid(),
          restaurantId,
          phone: customerPhone,
          email: customerEmail,
          name: customerName,
          visitCount: 1,
          totalSpend: amount,
          status: CustomerStatus.NEW,
          updatedAt: new Date(),
        },
      })
    }

    const order = await prisma.order.create({
      data: {
        id: cuid(),
        restaurantId,
        customerId: customer.id,
        amount,
      },
    })

    if (customer.phone) {
      const smsResult = await sendReviewRequestSMS(customer.phone)

      await prisma.automationLog.create({
        data: {
          id: cuid(),
          restaurantId,
          customerId: customer.id,
          orderId: order.id,
          action: 'review_request_sms',
          status: smsResult.success ? 'success' : 'failed',
          message: smsResult.message,
        },
      })
    }

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        status: customer.status,
        visitCount: customer.visitCount,
        totalSpend: customer.totalSpend,
      },
      order: {
        id: order.id,
      },
    })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

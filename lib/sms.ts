import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

export async function sendReviewRequestSMS(phoneNumber: string): Promise<{ success: boolean; message?: string }> {
  try {
    await client.messages.create({
      body: 'Thanks for visiting! Would you mind leaving us a quick review?',
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    })
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to send SMS',
    }
  }
}

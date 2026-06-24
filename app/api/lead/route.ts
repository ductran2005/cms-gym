import { NextRequest, NextResponse } from 'next/server'
import { leadFormSchema } from '@/lib/validations'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = leadFormSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Dữ liệu không hợp lệ.', errors: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { name, phone, email, note } = parsed.data
    const formName = (body.formName as string) ?? 'unknown'

    const webhookUrl = process.env.FORM_SUBMIT_WEBHOOK_URL
    const secret = process.env.FORM_SUBMIT_SECRET

    if (webhookUrl) {
      const webhookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(secret ? { 'x-webhook-secret': secret } : {}),
        },
        body: JSON.stringify({
          name,
          phone,
          email,
          note,
          formName,
          submittedAt: new Date().toISOString(),
          source: request.headers.get('referer') ?? '',
        }),
      })

      if (!webhookRes.ok) {
        console.error('Webhook error:', await webhookRes.text())
      }
    }

    return NextResponse.json({ success: true, message: 'Đăng ký thành công!' })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Lỗi server, vui lòng thử lại sau.' },
      { status: 500 }
    )
  }
}

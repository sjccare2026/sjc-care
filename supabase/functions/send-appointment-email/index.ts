import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const BREVO_API_KEY = Deno.env.get('BREVO_API_KEY')

const corsHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function sendEmail(to: string, toName: string, subject: string, html: string) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': BREVO_API_KEY!,
    },
    body: JSON.stringify({
      sender: { name: 'SJC Care', email: 'sjc.care2026@gmail.com' },
      to: [{ email: to, name: toName }],
      subject,
      htmlContent: html,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`Brevo error: ${JSON.stringify(data)}`)
  return data
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const {
      counselorEmail,
      counselorName,
      studentName,
      studentEmail,
      date,
      time,
      purpose,
      status,
    } = await req.json()

    const results = []

    // ── EMAIL 1: COUNSELOR ──────────────────────────────────
    const counselorHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <div style="background: #4E8D3E; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0;">SJC Care</h2>
          <p style="color: #d4edda; margin: 4px 0 0;">Guidance Information System</p>
        </div>
        <div style="background: #f9f9f9; padding: 24px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <h3 style="color: #1F2937;">Hello, ${counselorName}!</h3>
          <p style="color: #4B5563;">You have an appointment update in SJC Care.</p>
          <div style="background: white; border-radius: 6px; padding: 16px; border: 1px solid #e0e0e0; margin: 16px 0;">
            <p style="margin: 0 0 8px;"><strong>Student:</strong> ${studentName}</p>
            <p style="margin: 0 0 8px;"><strong>Date:</strong> ${date}</p>
            <p style="margin: 0 0 8px;"><strong>Time:</strong> ${time}</p>
            <p style="margin: 0 0 8px;"><strong>Purpose:</strong> ${purpose}</p>
            <p style="margin: 0;"><strong>Status:</strong>
              <span style="background: #D1FAE5; color: #065F46; padding: 2px 8px; border-radius: 20px; font-size: 13px;">
                ${status}
              </span>
            </p>
          </div>
          <p style="color: #9CA3AF; font-size: 12px; margin-top: 24px;">
            This is an automated message from SJC Care. Please do not reply to this email.
          </p>
        </div>
      </div>
    `

    const counselorResult = await sendEmail(
      counselorEmail,
      counselorName,
      `SJC Care — Appointment ${status}: ${studentName}`,
      counselorHtml
    )
    results.push({ to: 'counselor', ...counselorResult })

    // ── EMAIL 2: STUDENT ────────────────────────────────────
    if (studentEmail && studentEmail.trim() !== '') {
      const statusColors: Record<string, { bg: string; color: string }> = {
        'Pending':           { bg: '#FEF3C7', color: '#92400E' },
        'Confirmed':         { bg: '#D1FAE5', color: '#065F46' },
        'Done':              { bg: '#E0E7FF', color: '#3730A3' },
        'Cancelled':         { bg: '#FEE2E2', color: '#B91C1C' },
        'To be followed-up': { bg: '#FEF9C3', color: '#854D0E' },
      }
      const sc = statusColors[status] ?? { bg: '#D1FAE5', color: '#065F46' }

      const studentHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
          <div style="background: #4E8D3E; padding: 20px; border-radius: 8px 8px 0 0;">
            <h2 style="color: white; margin: 0;">SJC Care</h2>
            <p style="color: #d4edda; margin: 4px 0 0;">Guidance Information System</p>
          </div>
          <div style="background: #f9f9f9; padding: 24px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
            <h3 style="color: #1F2937;">Hello, ${studentName}!</h3>
            <p style="color: #4B5563;">
              Your guidance appointment has been
              <strong>${status.toLowerCase()}</strong>.
              Here are your appointment details:
            </p>
            <div style="background: white; border-radius: 6px; padding: 16px; border: 1px solid #e0e0e0; margin: 16px 0;">
              <p style="margin: 0 0 8px;"><strong>Counselor:</strong> ${counselorName}</p>
              <p style="margin: 0 0 8px;"><strong>Date:</strong> ${date}</p>
              <p style="margin: 0 0 8px;"><strong>Time:</strong> ${time}</p>
              <p style="margin: 0 0 8px;"><strong>Purpose:</strong> ${purpose}</p>
              <p style="margin: 0;"><strong>Status:</strong>
                <span style="background: ${sc.bg}; color: ${sc.color}; padding: 2px 8px; border-radius: 20px; font-size: 13px;">
                  ${status}
                </span>
              </p>
            </div>
            <div style="background: #e8f5e9; border-radius: 6px; padding: 12px 16px; margin-top: 16px;">
              <p style="margin: 0; color: #2e7d32; font-size: 13px;">
                📍 Please go to the <strong>Guidance Office</strong> at your scheduled time.
                If you need to reschedule, please contact your counselor directly.
              </p>
            </div>
            <p style="color: #9CA3AF; font-size: 12px; margin-top: 24px;">
              This is an automated message from SJC Care. Please do not reply to this email.
            </p>
          </div>
        </div>
      `

      const studentResult = await sendEmail(
        studentEmail.trim(),
        studentName,
        `SJC Care — Your Appointment is ${status}`,
        studentHtml
      )
      results.push({ to: 'student', ...studentResult })
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: corsHeaders,
      status: 200,
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      headers: corsHeaders,
      status: 500,
    })
  }
})
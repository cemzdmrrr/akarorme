import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { isAutomated, overLimit } from '@/lib/contact-filter';
import { createHash } from 'node:crypto';

function sanitize(value: string) {
  return value.replace(/<[^>]*>/g, '').trim().slice(0, 2000);
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
    }
    const { name, email, company, subject, message } = body;

    if (![name, email, subject, message].every(v => typeof v === 'string' && sanitize(v))
        || (company != null && typeof company !== 'string')
        || !['manufacturing','partnership','sampling','visit','other'].includes(subject)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    const sanitizedData = {
      name: sanitize(name),
      email: sanitize(email),
      company: sanitize(company || ''),
      subject: sanitize(subject),
      message: sanitize(message),
    };

    if (isAutomated(sanitizedData.name, sanitizedData.message, body.contact_reference)) {
      return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
    }
    const address = process.env.VERCEL === '1' && request.headers.get('x-vercel-forwarded-for');
    const key = createHash('sha256').update(address || email.toLowerCase()).digest('hex');
    if (overLimit(key)) {
      return NextResponse.json({ error: 'Too many requests' }, {status: 429, headers: {'Retry-After':'60'}});
    }
    // Admin paneline kaydetme işlemi, e-posta gönderimini engellememeli.
    // Blob bağlı değilse veya geçici olarak erişilemiyorsa mail yine gönderilir.
    try {
      const { createPersistedMessage } = await import('@/lib/admin-blob-store');
      await createPersistedMessage(sanitizedData);
    } catch (storageError) {
      console.error('Contact message could not be persisted:', storageError);
    }

    if (!process.env.RESEND_API_KEY) {
      console.error('Email sending failed: RESEND_API_KEY is not configured');
      return NextResponse.json({ error: 'Email service is not configured' }, { status: 503 });
    }

    try {
      const { getPersistedSettings } = await import('@/lib/admin-blob-store');
      const settings = await getPersistedSettings();
      const to = process.env.CONTACT_FORM_TO_EMAIL?.trim() || settings.contactEmail?.trim();

      if (!to) {
        return NextResponse.json({ error: 'Contact email is not configured' }, { status: 503 });
      }

      const resend = new Resend(process.env.RESEND_API_KEY);
      const result = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL?.trim() || 'AKAR ÖRME İletişim <bilgi@akarorme.com>',
        to,
        replyTo: sanitizedData.email,
        subject: `Yeni İletişim Formu: ${sanitizedData.subject}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #1a1a2e; border-bottom: 2px solid #C9A84C; padding-bottom: 10px;">
                Yeni İletişim Formu Mesajı
              </h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <tr>
                  <td style="padding: 8px 12px; font-weight: bold; color: #555; width: 120px;">Ad Soyad:</td>
                  <td style="padding: 8px 12px;">${sanitizedData.name}</td>
                </tr>
                <tr style="background: #f9f9f9;">
                  <td style="padding: 8px 12px; font-weight: bold; color: #555;">E-posta:</td>
                  <td style="padding: 8px 12px;"><a href="mailto:${sanitizedData.email}">${sanitizedData.email}</a></td>
                </tr>
                ${sanitizedData.company ? `
                <tr>
                  <td style="padding: 8px 12px; font-weight: bold; color: #555;">Firma:</td>
                  <td style="padding: 8px 12px;">${sanitizedData.company}</td>
                </tr>` : ''}
                <tr style="background: #f9f9f9;">
                  <td style="padding: 8px 12px; font-weight: bold; color: #555;">Konu:</td>
                  <td style="padding: 8px 12px;">${sanitizedData.subject}</td>
                </tr>
              </table>
              <div style="margin-top: 20px; padding: 16px; background: #f5f5f0; border-radius: 8px;">
                <p style="margin: 0 0 8px; font-weight: bold; color: #555;">Mesaj:</p>
                <p style="margin: 0; white-space: pre-wrap; color: #333;">${sanitizedData.message}</p>
              </div>
              <p style="margin-top: 20px; font-size: 12px; color: #999;">
                Bu mesaj akarorme.com iletişim formundan gönderilmiştir.
              </p>
            </div>
        `,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }
    } catch (emailErr) {
      console.error('Email sending failed:', emailErr);
      return NextResponse.json({ error: 'Email could not be sent' }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

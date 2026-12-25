const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
export const DEFAULT_CONTACT_RECIPIENT = 'haekalsyamputra@gmail.com';

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^['"]+|['"]+$/g, '').trim();
}

const serviceId = cleanEnv(import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined);
const templateId = cleanEnv(import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined);
const publicKey = cleanEnv(import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined);

export const isEmailJsConfigured = Boolean(serviceId && templateId && publicKey);

export interface ContactEmailPayload {
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  subject: string;
  message: string;
}

export interface EmailJsSendResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

/**
 * Sends a notification email to haekalsyamputra@gmail.com via EmailJS REST API.
 * Uses zero external dependencies and fails gracefully if EmailJS env vars aren't configured.
 */
export async function sendContactEmailNotification(
  payload: ContactEmailPayload
): Promise<EmailJsSendResult> {
  if (!isEmailJsConfigured) {
    return { sent: false, skipped: true };
  }

  const cleanPhone = (payload.senderPhone ?? '').trim();

  const templateParams = {
    to_email: DEFAULT_CONTACT_RECIPIENT,
    from_name: payload.senderName.trim(),
    from_email: payload.senderEmail.trim(),
    reply_to: payload.senderEmail.trim(),
    from_phone: cleanPhone || 'Tidak diisi',
    subject: payload.subject.trim(),
    message: payload.message.trim(),
    sent_at: new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }),
  };

  try {
    const res = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { sent: false, error: text || `EmailJS HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Gagal menghubungi EmailJS.',
    };
  }
}

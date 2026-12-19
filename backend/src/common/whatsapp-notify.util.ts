import { PrismaService } from '../database/prisma.service';

export interface WhatsAppNotifyPayload {
  typeLabel: string;
  referenceNo?: string;
  customerName?: string;
  customerPhone?: string;
  title?: string;
  date?: string;
  amount?: number | string;
  address?: string;
  notes?: string;
}

export interface WhatsAppNotifyResult {
  whatsappNumber: string;
  whatsappUrl: string;
  whatsappQueued: boolean;
}

export async function dispatchAdminWhatsApp(
  prisma: PrismaService,
  tenantId: string,
  payload: WhatsAppNotifyPayload,
): Promise<WhatsAppNotifyResult> {
  const website = await prisma.websiteConfig
    .findUnique({ where: { tenantId }, select: { businessName: true, extra: true } })
    .catch(() => null);

  const extra = ((website && website.extra) || {}) as Record<string, any>;
  const rawWa = String(extra.whatsappPhone || extra.contactPhone || '7651972973').trim();
  const digitsOnly = rawWa.replace(/\D/g, '');
  const waDigits = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly || '917651972973';

  const messageText = [
    `*${payload.typeLabel}*${payload.referenceNo ? ` (${payload.referenceNo})` : ''}`,
    `Business: ${website?.businessName || 'Kashi Service Ecosystem'}`,
    payload.title ? `Item/Service: ${payload.title}` : '',
    payload.customerName ? `Customer: ${payload.customerName}${payload.customerPhone ? ` (${payload.customerPhone})` : ''}` : '',
    payload.date ? `Date: ${payload.date}` : '',
    payload.amount !== undefined && Number(payload.amount) > 0 ? `Amount: ₹${Number(payload.amount).toLocaleString('en-IN')}` : '',
    payload.address ? `Location/Address: ${payload.address}` : '',
    payload.notes ? `Details: ${payload.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(messageText)}`;
  const waApiUrl = String(extra.whatsappApiUrl || '').trim();
  const waToken = String(extra.whatsappToken || '').trim();
  let whatsappQueued = false;

  if (waApiUrl && waToken) {
    whatsappQueued = true;
    setImmediate(async () => {
      try {
        await fetch(waApiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${waToken}`,
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: waDigits,
            type: 'text',
            text: { body: messageText },
          }),
        });
      } catch (err) {
        console.warn('[WhatsApp Notify] Background dispatch error:', err instanceof Error ? err.message : err);
      }
    });
  }

  return { whatsappNumber: waDigits, whatsappUrl, whatsappQueued };
}

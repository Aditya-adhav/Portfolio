export interface VisitClientPayload {
  path?: string;
  referrer?: string;
  viewport?: string;
  timezone?: string;
}

export interface VisitContext {
  timestampIso: string;
  timestampIst: string;
  path: string;
  referrer: string;
  viewport: string;
  timezone: string;
  ip: string;
  location: string;
  device: string;
  userAgent: string;
}

export interface AlertDeliveryResult {
  status:
    | 'sent'
    | 'not_configured'
    | 'bot_ignored'
    | 'localhost_ignored'
    | 'rate_limited';
  delivered: Array<'telegram'>;
  failed: Array<{ channel: 'telegram'; reason: string }>;
}

const DEFAULT_COOLDOWN_MS = 10 * 60 * 1000;
const MAX_COOLDOWN_ENTRIES = 500;
const recentVisitors = new Map<string, number>();

const BOT_UA_PATTERN =
  /(bot\b|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|lighthouse|pagespeed|uptime|pingdom|curl|wget|python-requests)/i;

function sanitizeText(value: unknown, maxLength: number, fallback = 'Unknown'): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\r\n\t\u0000-\u001f]+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLength);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isAutomatedCrawler(userAgent: string): boolean {
  return BOT_UA_PATTERN.test(userAgent);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return sanitizeText(firstIp, 64, 'unknown');
  }
  const realIp =
    headers.get('x-real-ip') || headers.get('cf-connecting-ip') || headers.get('x-client-ip');
  return sanitizeText(realIp, 64, 'unknown');
}

export function isLocalhostIp(ip: string): boolean {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '::ffff:127.0.0.1' ||
    ip.toLowerCase() === 'localhost'
  );
}

export function detectDeviceSummary(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  const formFactor = /mobile|iphone|android.*mobile|windows phone/i.test(userAgent)
    ? 'Mobile'
    : /ipad|tablet/i.test(userAgent)
    ? 'Tablet'
    : 'Desktop';

  let os = 'Unknown OS';
  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';
  else if (ua.includes('mac os')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';

  let browser = 'Browser';
  if (ua.includes('edg/')) browser = 'Edge';
  else if (ua.includes('opr/') || ua.includes('opera')) browser = 'Opera';
  else if (ua.includes('chrome/')) browser = 'Chrome';
  else if (ua.includes('firefox/')) browser = 'Firefox';
  else if (ua.includes('safari/')) browser = 'Safari';

  return `${formFactor} • ${os} / ${browser}`;
}

export function extractGeoLocation(headers: Headers): string {
  const rawCity = headers.get('x-vercel-ip-city') || headers.get('cf-ipcity') || '';
  const rawRegion =
    headers.get('x-vercel-ip-country-region') || headers.get('cf-region') || '';
  const rawCountry =
    headers.get('x-vercel-ip-country') || headers.get('cf-ipcountry') || '';

  const parts = [rawCity, rawRegion, rawCountry]
    .map((part) => {
      try {
        return decodeURIComponent(part).trim();
      } catch {
        return part.trim();
      }
    })
    .filter(Boolean);

  return parts.length > 0 ? sanitizeText(parts.join(', '), 120) : 'Direct / Local';
}

export function buildVisitContext(
  headers: Headers,
  payload: VisitClientPayload
): VisitContext {
  const now = new Date();
  const userAgent = sanitizeText(headers.get('user-agent'), 240, 'Unknown UA');
  const ip = extractClientIp(headers);

  return {
    timestampIso: now.toISOString(),
    timestampIst: now.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
      hour12: true,
    }),
    path: sanitizeText(payload.path, 160, '/'),
    referrer: sanitizeText(payload.referrer, 220, 'Direct'),
    viewport: sanitizeText(payload.viewport, 40, 'Unknown'),
    timezone: sanitizeText(payload.timezone, 64, 'Unknown'),
    ip,
    location: extractGeoLocation(headers),
    device: detectDeviceSummary(userAgent),
    userAgent,
  };
}

function isWithinCooldown(visitorKey: string): boolean {
  const configured = Number(process.env.VISIT_ALERT_COOLDOWN_MS);
  const cooldownMs =
    Number.isFinite(configured) && configured >= 0 ? configured : DEFAULT_COOLDOWN_MS;
  if (cooldownMs === 0) return false;

  const now = Date.now();
  const prev = recentVisitors.get(visitorKey);
  if (prev !== undefined && now - prev < cooldownMs) {
    return true;
  }

  if (recentVisitors.size >= MAX_COOLDOWN_ENTRIES) {
    for (const [key, seenAt] of recentVisitors.entries()) {
      if (now - seenAt >= cooldownMs) {
        recentVisitors.delete(key);
      }
    }
    if (recentVisitors.size >= MAX_COOLDOWN_ENTRIES) {
      const oldestKey = recentVisitors.keys().next().value;
      if (oldestKey) recentVisitors.delete(oldestKey);
    }
  }

  recentVisitors.set(visitorKey, now);
  return false;
}

async function sendTelegramAlert(ctx: VisitContext): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const text = [
    `<b>Portfolio Visitor Alert</b>`,
    ``,
    `<b>Time (IST):</b> ${escapeHtml(ctx.timestampIst)}`,
    `<b>Page:</b> ${escapeHtml(ctx.path)}`,
    `<b>Location:</b> ${escapeHtml(ctx.location)}`,
    `<b>Device:</b> ${escapeHtml(ctx.device)} (${escapeHtml(ctx.viewport)})`,
    `<b>Referrer:</b> ${escapeHtml(ctx.referrer)}`,
    `<b>Timezone:</b> ${escapeHtml(ctx.timezone)}`,
    `<b>IP:</b> <code>${escapeHtml(ctx.ip)}</code>`,
  ].join('\n');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Telegram API ${res.status}: ${body.slice(0, 180)}`);
  }
}

export async function processVisitAlert(
  headers: Headers,
  payload: VisitClientPayload
): Promise<AlertDeliveryResult> {
  const ctx = buildVisitContext(headers, payload);

  if (isAutomatedCrawler(ctx.userAgent)) {
    return { status: 'bot_ignored', delivered: [], failed: [] };
  }

  if (process.env.VISIT_ALERT_IGNORE_LOCALHOST === 'true' && isLocalhostIp(ctx.ip)) {
    return { status: 'localhost_ignored', delivered: [], failed: [] };
  }

  const hasTelegram = Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()
  );

  if (!hasTelegram) {
    return { status: 'not_configured', delivered: [], failed: [] };
  }

  const visitorKey = `${ctx.ip}|${ctx.userAgent.slice(0, 80)}`;
  if (isWithinCooldown(visitorKey)) {
    return { status: 'rate_limited', delivered: [], failed: [] };
  }

  try {
    await sendTelegramAlert(ctx);
    return { status: 'sent', delivered: ['telegram'], failed: [] };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unknown error';
    return {
      status: 'sent',
      delivered: [],
      failed: [{ channel: 'telegram', reason }],
    };
  }
}

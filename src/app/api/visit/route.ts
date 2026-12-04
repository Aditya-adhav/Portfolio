import { NextResponse } from 'next/server';
import { processVisitAlert, type VisitClientPayload } from '@/lib/visitAlert';

export async function POST(request: Request) {
  let payload: VisitClientPayload = {};

  try {
    const raw = await request.text();
    if (raw && raw.length <= 2048) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        payload = parsed as VisitClientPayload;
      }
    }
  } catch {
    payload = {};
  }

  const result = await processVisitAlert(request.headers, payload);

  if (result.failed.length > 0) {
    console.error('[visit-alert] delivery error:', result.failed);
  }

  return NextResponse.json({
    ok: true,
    status: result.status,
    delivered: result.delivered,
  });
}

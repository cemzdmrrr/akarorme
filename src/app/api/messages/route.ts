import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getPersistedMessages,
  createPersistedMessage,
  deleteInboxSelection,
} from '@/lib/admin-blob-store';
import { requireAdmin } from '@/lib/server-auth';

export const dynamic = 'force-dynamic';

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authenticated) return auth.response;
  const ids = (await request.json().catch(() => null))?.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > 100 ||
      ids.some(id => typeof id !== 'string' || !id.trim())) {
    return NextResponse.json({error: 'Invalid selection'}, {status: 400});
  }
  try {
    const remaining = await deleteInboxSelection(ids);
    if (!remaining) return NextResponse.json({error: 'Selection changed'}, {status: 409});
    return NextResponse.json(remaining);
  } catch (error) {
    const detail = error instanceof Error ? error.message + ' ' + String(error.cause) : '';
    const reason = detail.match(/precondition|etag|ifMatch|overwrite|already exists|access denied|forbidden|not authorized|token|quota|suspended|blocked|rate limit|private|public|content.length|fetch failed|timeout|invalid url|not a function|inbox unavailable|invalid inbox|locked|disabled|conflict|unauthorized|not found|bad request|invalid pathname|signature|unsupported|[45]\d\d\b/gi);
    const kind = error instanceof Error && /^(Blob\w*Error|TypeError|SyntaxError|RangeError)$/.test(error.name) ? error.name : 'Error';
    const code = [kind, ...new Set(reason || [])].join(' ').slice(0,120);
    console.error('Inbox delete failed', code);
    return NextResponse.json({error: 'Delete failed', code}, {status: 500});
  }
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authenticated) return auth.response;

  try {
    const messages = await getPersistedMessages();
    return NextResponse.json(messages);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authenticated) return auth.response;
  try {
    const body = await request.json();
    if (!body.name || !body.email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }
    const msg = await createPersistedMessage(body);
    revalidatePath('/');
    return NextResponse.json(msg, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

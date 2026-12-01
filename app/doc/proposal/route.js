import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { currentMember } from '@/lib/session';
import { isApproved } from '@/lib/roles';

export const runtime = 'nodejs';

// 提案資料（社外秘）。承認済みメンバーだけが見られる
export async function GET(req) {
  const me = await currentMember();
  if (!isApproved(me)) return new Response('unauthorized', { status: 401 });
  const buf = await readFile(path.join(process.cwd(), 'private', 'proposal.pdf'));
  const dl = new URL(req.url).searchParams.get('dl') === '1';
  const name = encodeURIComponent('個別説明会_提案資料.pdf');
  return new Response(buf, { headers: {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename="proposal.pdf"; filename*=UTF-8''${name}`,
    'Cache-Control': 'private, max-age=300',
  } });
}

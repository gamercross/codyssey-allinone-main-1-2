// 시험에서만 쓰는 가짜 서버. 진짜 supabase-js가 보내는 HTTP 요청을 받아 진짜처럼 답한다.
// 앱은 이 파일을 모른다(src에서 부르지 않는다).
const encode = (value) => btoa(JSON.stringify(value)).replace(/=+$/, '');

export const ME = '00000000-0000-4000-8000-000000000001';
export const OTHER = '00000000-0000-4000-8000-000000000002';

export const sampleRoute = (over = {}) => ({
  id: 1,
  owner: OTHER,
  title: '주말 몰아 하기',
  job: '아델',
  daily_hours: 2,
  target_level: 260,
  plan: '평일은 일일 퀘스트만, 주말에 사냥',
  created_at: '2026-12-01T09:00:00+00:00',
  updated_at: '2026-12-01T09:00:00+00:00',
  ...over,
});

const json = (body, status = 200) => ({ status, body });
const noRow = () =>
  json({ code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object' }, 406);

export function createFakeSupabase(rows = []) {
  const db = { rows: [...rows], requests: [], statuses: [], nextFailure: null, gate: null };
  let nextId = Math.max(0, ...rows.map((row) => row.id)) + 1;

  function session() {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    const claims = { sub: ME, role: 'authenticated', is_anonymous: true, exp: expiresAt };
    return {
      access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.c2ln`,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: expiresAt,
      refresh_token: 'refresh',
      user: { id: ME, aud: 'authenticated', role: 'authenticated', is_anonymous: true },
    };
  }

  function answer({ method, url, headers, body }) {
    const { pathname, searchParams } = new URL(url);
    if (pathname === '/auth/v1/signup') return json(session());
    if (pathname !== '/rest/v1/routes') return json({ message: 'no such path' }, 404);

    const wantsOne = headers.get('accept')?.includes('vnd.pgrst.object');
    const reply = (found, status) => {
      if (!wantsOne) return json(found, status);
      return found.length === 1 ? json(found[0], status) : noRow();
    };
    const id = searchParams.get('id')?.replace('eq.', '');
    if (id && !/^\d+$/.test(id)) return json({ code: '22P02', message: 'invalid input' }, 400);
    const matched = db.rows.filter((row) => !id || String(row.id) === id);
    // 접근 규칙 흉내: 쓴 사람만 고치고 지운다. 남의 줄은 오류 없이 0줄이 된다.
    const mine = matched.filter((row) => row.owner === ME && headers.get('authorization')?.includes('.'));

    if (method === 'GET') {
      return reply(matched.toSorted((a, b) => b.updated_at.localeCompare(a.updated_at)), 200);
    }
    if (method === 'POST') {
      const now = new Date().toISOString();
      const row = { id: nextId++, owner: ME, created_at: now, updated_at: now, ...body };
      db.rows.push(row);
      return reply([row], 201);
    }
    if (method === 'PATCH') {
      mine.forEach((row) => Object.assign(row, body, { updated_at: new Date().toISOString() }));
      return reply(mine, 200);
    }
    if (method === 'DELETE') {
      db.rows = db.rows.filter((row) => !mine.includes(row));
      return reply(mine, 200);
    }
    return json({ message: 'no such method' }, 405);
  }

  async function fetchFake(input, init = {}) {
    const request = {
      method: init.method ?? 'GET',
      url: String(input.url ?? input),
      headers: new Headers(init.headers),
      body: init.body ? JSON.parse(init.body) : undefined,
    };
    db.requests.push(request);
    if (db.gate) await db.gate;
    if (db.nextFailure) {
      const failure = db.nextFailure;
      db.nextFailure = null;
      if (failure === 'offline') throw new TypeError('Failed to fetch');
      return new Response(JSON.stringify(failure.body), { status: failure.status });
    }
    const { status, body } = answer(request);
    db.statuses.push(status);
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  }

  return {
    db,
    fetch: fetchFake,
    failNext: (failure = 'offline') => {
      db.nextFailure = failure;
    },
    // 답을 붙들어 「받는 중」을 본다. 돌려준 함수를 부르면 풀린다.
    hold: () => {
      let release;
      db.gate = new Promise((resolve) => {
        release = () => {
          db.gate = null;
          resolve();
        };
      });
      return release;
    },
  };
}

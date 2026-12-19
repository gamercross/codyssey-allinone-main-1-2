import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeSupabase, ME, OTHER, PASSWORD, sampleRoute } from './fakeSupabase.js';

let server;
let user;

// 앱을 시험마다 새로 불러온다. 앞 시험의 로그인이 supabase-js 안에 남지 않게 한다.
async function open(path, rows = []) {
  server = createFakeSupabase(rows);
  vi.stubGlobal('fetch', server.fetch);
  const { default: App } = await import('../src/App.jsx');
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

// 이미 로그인한 채로 연다.
async function openSignedIn(path, rows) {
  await open('/', rows);
  const { signIn, signOut } = await import('../src/lib/authApi.js');
  await act(() => signIn({ email: 'me@example.com', password: PASSWORD }));
  await screen.findByRole('button', { name: '로그아웃' });
  cleanup();
  const { default: App } = await import('../src/App.jsx');
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  await screen.findByRole('button', { name: '로그아웃' });
  return { signOut: () => act(signOut) };
}

async function fillAccount(email, password) {
  await user.type(await screen.findByLabelText('이메일'), email);
  await user.type(screen.getByLabelText('비밀번호'), password);
}

async function fillForm({ title, job, hours, level, plan }) {
  const fields = { 제목: title, 직업: job, '하루에 할 시간': hours, '목표 레벨': level, '할 일': plan };
  for (const [label, text] of Object.entries(fields)) {
    const field = screen.getByLabelText(label);
    await user.clear(field);
    await user.type(field, text);
  }
}

const heading = (name) => screen.findByRole('heading', { level: 1, name });
const button = (name) => screen.getByRole('button', { name });
const NEW = { title: '방학 루트', job: '비숍', hours: '3', level: '270', plan: '아침에 일일 퀘스트' };

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  user = userEvent.setup();
});

describe('길', () => {
  it.each([
    ['/', /어떻게 키울까요/],
    ['/routes', '루트 목록'],
    ['/routes/1', '주말 몰아 하기'],
    ['/login', '로그인'],
    ['/signup', '가입하기'],
    ['/nowhere', '없는 주소'],
  ])('%s가 열린다', async (path, name) => {
    await open(path, [sampleRoute()]);
    expect(await heading(name)).toBeTruthy();
    expect(screen.getByRole('navigation', { name: '주 메뉴' })).toBeTruthy();
  });

  it('메뉴로 첫 화면 → 목록 → 새로 쓰기를 오간다', async () => {
    await openSignedIn('/');
    await user.click(screen.getByRole('link', { name: '루트 목록' }));
    await heading('루트 목록');
    const menu = screen.getByRole('navigation', { name: '주 메뉴' });
    await user.click(within(menu).getByRole('link', { name: '새로 쓰기' }));
    await heading('새로 쓰기');
  });
});

describe('한 바퀴', () => {
  it('새로 쓰기 → 상세 → 고치기 → 목록 → 지우기', async () => {
    await openSignedIn('/routes/new');
    await fillForm(NEW);
    await user.click(button('저장'));

    await heading('방학 루트');
    expect(screen.getByRole('status', { name: '알림' }).textContent).toContain('새 루트를 저장했어요');
    expect(server.db.rows).toMatchObject([{ owner: ME, daily_hours: 3, target_level: 270 }]);

    await user.click(await screen.findByRole('link', { name: '고치기' }));
    const title = await screen.findByLabelText('제목');
    expect(title.value).toBe('방학 루트');
    await user.clear(title);
    await user.type(title, '겨울 루트');
    await user.click(button('고친 것 저장'));
    await heading('겨울 루트');

    await user.click(screen.getByRole('link', { name: '목록으로' }));
    await user.click(await screen.findByRole('link', { name: '겨울 루트' }));
    await user.click(await screen.findByRole('button', { name: '지우기' }));
    expect(server.db.rows).toHaveLength(1);
    await user.click(button('네, 지울게요'));

    await heading('루트 목록');
    expect(await screen.findByText('아직 적은 루트가 없어요')).toBeTruthy();
    expect(server.db.rows).toHaveLength(0);
  });

  it('루트는 브라우저 저장소에 남지 않는다', async () => {
    await openSignedIn('/routes/new');
    await fillForm(NEW);
    await user.click(button('저장'));
    await heading('방학 루트');
    expect(JSON.stringify({ ...localStorage })).not.toContain('방학 루트');
  });
});

describe('네 상태', () => {
  it('받는 중 → 됨', async () => {
    await open('/');
    const release = server.hold();
    await user.click(screen.getByRole('link', { name: '루트 보기' }));
    expect(screen.getByText('받는 중이에요')).toBeTruthy();
    release();
    expect(await screen.findByText('아직 적은 루트가 없어요')).toBeTruthy();
    expect(screen.queryByText('받는 중이에요')).toBeNull();
  });

  it('실패하면 알리고, 다시 시도하면 받는다', async () => {
    await open('/', [sampleRoute()]);
    server.failNext();
    await user.click(screen.getByRole('link', { name: '루트 보기' }));
    expect((await screen.findByRole('alert')).textContent).toContain('받지 못했어요');
    await user.click(button('다시 시도'));
    expect(await screen.findByRole('link', { name: '주말 몰아 하기' })).toBeTruthy();
  });

  it.each(['/routes/99', '/routes/abc', `/routes/${'9'.repeat(30)}`])('%s처럼 없는 루트는 목록으로 보낸다', async (path) => {
    await open(path, [sampleRoute()]);
    expect((await screen.findByRole('alert')).textContent).toContain('루트를 찾지 못했어요');
    expect(screen.getByRole('link', { name: '루트 목록으로' })).toBeTruthy();
    // 없는 루트는 서버 오류가 아니다. 오류 답(4xx)을 받으면 브라우저 콘솔이 빨개진다.
    expect(server.db.statuses.every((status) => status < 400)).toBe(true);
  });
});

describe('값이 바뀌면 화면이 바뀐다', () => {
  it('거르기 → 목록', async () => {
    await open('/routes', [sampleRoute(), sampleRoute({ id: 2, title: '매일 조금', job: '비숍' })]);
    await user.selectOptions(await screen.findByLabelText('직업'), '비숍');
    expect(screen.queryByRole('link', { name: '주말 몰아 하기' })).toBeNull();
    expect(screen.getByRole('link', { name: '매일 조금' })).toBeTruthy();

    await user.type(screen.getByLabelText('찾을 말'), '없는 말');
    expect(screen.getByText('맞는 루트가 없어요')).toBeTruthy();
    await user.click(button('모두 보기'));
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(1);
  });

  it('치는 중 → 미리보기', async () => {
    await openSignedIn('/routes/new');
    await user.type(await screen.findByLabelText('제목'), '새벽 루트');
    const preview = screen.getByRole('region', { name: '미리보기' });
    expect(within(preview).getByRole('heading', { name: '새벽 루트' })).toBeTruthy();
  });
});

describe('폼', () => {
  it('빈칸이면 보내지 않고, 칸마다 까닭을 말하고, 첫 칸으로 옮긴다', async () => {
    await openSignedIn('/routes/new');
    await user.click(button('저장'));
    const title = screen.getByLabelText('제목');
    expect(title.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(title);
    expect(screen.getByText('제목을 적어 주세요.')).toBeTruthy();
    expect(screen.getByText('할 일을 적어 주세요.')).toBeTruthy();
    expect(server.db.rows).toEqual([]);
  });

  it('보내는 동안 단추가 잠긴다', async () => {
    await openSignedIn('/routes/new');
    await fillForm(NEW);
    const release = server.hold();
    await user.click(button('저장'));
    expect(button('저장하는 중').disabled).toBe(true);
    release();
    await heading('방학 루트');
    expect(server.db.rows).toHaveLength(1);
  });

  it('실패하면 알리고, 친 글은 남고, 다시 낼 수 있다', async () => {
    await openSignedIn('/routes/new');
    await fillForm(NEW);
    server.failNext();
    await user.click(button('저장'));
    expect((await screen.findByRole('alert')).textContent).toContain('저장하지 못했어요');
    expect(screen.getByLabelText('제목').value).toBe('방학 루트');
    await user.click(button('저장'));
    await heading('방학 루트');
  });
});

describe('로그인', () => {
  it('새로 쓰기를 누르면 로그인으로 가고, 로그인하면 새로 쓰기로 돌아온다', async () => {
    await open('/');
    await user.click(screen.getByRole('link', { name: '루트 보기' }));
    await user.click(await screen.findByRole('link', { name: '첫 루트 쓰기' }));
    await heading('로그인');
    await fillAccount('me@example.com', PASSWORD);
    await user.click(button('로그인'));
    await heading('새로 쓰기');
    expect(button('로그아웃')).toBeTruthy();
    expect(screen.getByText('me@example.com')).toBeTruthy();
  });

  it('틀린 비밀번호와 없는 이메일은 같은 글을 본다', async () => {
    const texts = [];
    for (const email of ['me@example.com', 'nobody@example.com']) {
      await open('/login');
      await fillAccount(email, 'wrong-password');
      await user.click(button('로그인'));
      texts.push((await screen.findByRole('alert')).textContent);
      expect(button('로그인').disabled).toBe(false);
      cleanup();
    }
    expect(texts[0]).toContain('이메일이나 비밀번호가 맞지 않아요');
    expect(texts[1]).toBe(texts[0]);
  });

  it('메일 확인 전이면 그렇게 말한다', async () => {
    await open('/login');
    await fillAccount('waiting@example.com', PASSWORD);
    await user.click(button('로그인'));
    expect((await screen.findByRole('alert')).textContent).toContain('메일 확인이 끝나지 않았어요');
  });

  it('로그아웃하면 목록으로 가고 다시 막힌다', async () => {
    await openSignedIn('/routes/new');
    await user.click(button('로그아웃'));
    await heading('루트 목록');
    await screen.findByRole('link', { name: '로그인' });
    const menu = screen.getByRole('navigation', { name: '주 메뉴' });
    await user.click(within(menu).getByRole('link', { name: '새로 쓰기' }));
    await heading('로그인');
  });

  it('쓰는 도중에 로그인이 풀려도 쓰던 글이 남는다', async () => {
    const { signOut } = await openSignedIn('/routes/1/edit', [sampleRoute({ owner: ME })]);
    const title = await screen.findByLabelText('제목');
    await user.clear(title);
    await user.type(title, '쓰던 글');
    await signOut();
    expect((await screen.findByRole('alert')).textContent).toContain('로그인이 풀렸어요');
    expect(screen.getByLabelText('제목').value).toBe('쓰던 글');
    await user.click(button('고친 것 저장'));
    expect(await screen.findByText('저장하지 못했어요')).toBeTruthy();
    expect(server.db.rows[0].title).toBe('주말 몰아 하기');
  });
});

describe('가입', () => {
  it.each(['new@example.com', 'me@example.com'])('%s: 처음이든 이미 있든 같은 글을 본다', async (email) => {
    await open('/signup');
    await fillAccount(email, 'long-enough');
    await user.click(button('가입하기'));
    expect(await screen.findByText('메일을 확인해 주세요')).toBeTruthy();
    expect(screen.getByRole('link', { name: '로그인으로' })).toBeTruthy();
  });

  it.each([
    ['email_address_not_authorized', 400, '가입을 끝낼 수 없어요'],
    ['over_email_send_rate_limit', 429, '메일을 너무 자주 보냈어요'],
    ['weak_password', 422, '비밀번호가 너무 쉬워요'],
  ])('%s면 까닭을 말한다', async (code, status, text) => {
    await open('/signup');
    await fillAccount('new@example.com', 'long-enough');
    server.failNext({ status, body: { code, message: code } });
    await user.click(button('가입하기'));
    expect((await screen.findByRole('alert')).textContent).toContain(text);
  });
});

describe('남의 루트', () => {
  it('로그인하지 않아도 읽고, 고치기 · 지우기는 없다', async () => {
    await open('/routes/1', [sampleRoute()]);
    await heading('주말 몰아 하기');
    expect(await screen.findByText(/쓴 사람만/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });

  it('로그인해도 남의 것이면 고치기 주소에 폼이 없다', async () => {
    await openSignedIn('/routes/1/edit', [sampleRoute({ owner: OTHER })]);
    expect(await screen.findByText('고칠 수 없는 루트예요')).toBeTruthy();
    expect(screen.queryByLabelText('제목')).toBeNull();
  });

  it('서버가 0줄을 주면 지웠다고 하지 않는다', async () => {
    await openSignedIn('/routes/1', [sampleRoute({ owner: ME })]);
    await user.click(await screen.findByRole('button', { name: '지우기' }));
    server.db.rows[0].owner = OTHER;
    await user.click(button('네, 지울게요'));
    expect((await screen.findByRole('alert')).textContent).toContain('지우지 못했어요');
    expect(server.db.rows).toHaveLength(1);
  });
});

describe('연결 전', () => {
  it('주소와 키가 없으면 그렇게 말하고, 아무 데도 요청하지 않는다', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    await open('/routes');
    expect(screen.getByText('연결 전')).toBeTruthy();
    expect((await screen.findByRole('alert')).textContent).toContain('연결 전이에요');
    await waitFor(() => expect(server.db.requests).toEqual([]));
    vi.unstubAllEnvs();
  });

  it('비밀 키를 넣으면 연결하지 않는다', async () => {
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_secret_test');
    await open('/');
    expect(screen.getByText('연결 전')).toBeTruthy();
    vi.unstubAllEnvs();
  });
});

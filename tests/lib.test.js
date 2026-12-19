import { describe, expect, it } from 'vitest';
import { validateLogin, validateSignUp } from '../src/lib/accountForm.js';
import { toAppError } from '../src/lib/errors.js';
import { filterRoutes, jobsOf, NO_FILTER } from '../src/lib/filterRoutes.js';
import { EMPTY_VALUES, validateRoute } from '../src/lib/routeForm.js';

const GOOD = { title: '루트', job: '아델', dailyHours: '1.5', targetLevel: '260', plan: '사냥' };

describe('폼 규칙', () => {
  it('빈 폼은 다섯 칸이 모두 걸린다', () => {
    expect(Object.keys(validateRoute(EMPTY_VALUES))).toEqual(Object.keys(EMPTY_VALUES));
  });

  it('맞는 값은 걸리지 않는다', () => {
    expect(validateRoute(GOOD)).toEqual({});
  });

  it.each([
    ['title', '   '],
    ['title', '가'.repeat(61)],
    ['dailyHours', '0'],
    ['dailyHours', '24.5'],
    ['dailyHours', '1.3'],
    ['dailyHours', '두 시간'],
    ['targetLevel', '0'],
    ['targetLevel', '301'],
    ['targetLevel', '260.5'],
  ])('%s 칸의 「%s」는 막는다', (name, value) => {
    expect(Object.keys(validateRoute({ ...GOOD, [name]: value }))).toEqual([name]);
  });
});

describe('로그인 · 가입 규칙', () => {
  it.each(['', '  ', 'name', 'name@', 'name@example', 'a b@example.com'])('이메일 「%s」는 막는다', (email) => {
    expect(Object.keys(validateLogin({ email, password: 'x' }))).toEqual(['email']);
  });

  it('비밀번호 길이는 가입할 때만 본다', () => {
    const short = { email: 'name@example.com', password: '1234567' };
    expect(validateLogin(short)).toEqual({});
    expect(Object.keys(validateSignUp(short))).toEqual(['password']);
    expect(validateSignUp({ ...short, password: '12345678' })).toEqual({});
  });
});

describe('거르기', () => {
  const routes = [
    { title: '주말 몰아 하기', job: '아델', plan: '사냥' },
    { title: '매일 조금', job: '비숍', plan: 'Boss 먼저' },
  ];

  it('고른 것이 없으면 모두 보인다', () => {
    expect(filterRoutes(routes, NO_FILTER)).toEqual(routes);
  });

  it('찾을 말은 제목과 할 일에서 찾고 큰 글자 · 작은 글자를 가리지 않는다', () => {
    expect(filterRoutes(routes, { text: ' boss ', job: '' })).toEqual([routes[1]]);
  });

  it('직업과 찾을 말이 둘 다 맞아야 남는다', () => {
    expect(filterRoutes(routes, { text: '조금', job: '아델' })).toEqual([]);
  });

  it('직업 목록은 겹치지 않고 가나다 차례다', () => {
    expect(jobsOf([...routes, routes[0]])).toEqual(['비숍', '아델']);
  });
});

describe('오류 바꾸기', () => {
  it.each([
    ['23514', 'invalid'],
    ['42501', 'signed-out'],
    ['invalid_credentials', 'wrong-login'],
    ['PGRST205', 'setup'],
    ['처음 보는 것', 'unknown'],
  ])('%s → %s', (code, kind) => {
    expect(toAppError({ code }).kind).toBe(kind);
  });
});

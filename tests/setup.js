import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, expect, vi } from 'vitest';

// jsdom에 없는 것 둘
window.scrollTo = () => {};
window.matchMedia = () => ({ matches: false });

// 콘솔 오류가 하나라도 나면 그 시험은 실패다.
beforeEach(() => {
  vi.spyOn(console, 'error');
});

afterEach(() => {
  cleanup();
  const { calls } = console.error.mock;
  vi.restoreAllMocks();
  expect(calls).toEqual([]);
});

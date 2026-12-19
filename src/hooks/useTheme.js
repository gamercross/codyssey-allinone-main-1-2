import { useEffect, useState } from 'react';

// 밝기 취향만 이 브라우저에 기억한다. 루트는 여기에 두지 않는다.
const KEY = 'theme';

function firstTheme() {
  const saved = localStorage.getItem(KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(firstTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    setTheme(next);
  };
  return { theme, toggleTheme };
}

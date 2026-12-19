import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} · 내 루트 노트`;
  }, [title]);
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const SHOW_MS = 6000;
const NoticeContext = createContext(null);

// 저장한 화면을 떠난 뒤에도 알림이 남아야 해서, 화면 바깥(앱 맨 위)에 둔다.
export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const showNotice = useCallback((text) => setNotice({ text }), []);
  const hideNotice = useCallback(() => setNotice(null), []);
  const value = useMemo(
    () => ({ notice, showNotice, hideNotice }),
    [notice, showNotice, hideNotice],
  );
  return <NoticeContext.Provider value={value}>{children}</NoticeContext.Provider>;
}

export const useNotice = () => useContext(NoticeContext);

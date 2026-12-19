import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { isConnected } from '../lib/supabase.js';
import Header from './Header.jsx';
import Notice from './Notice.jsx';

export default function Layout() {
  const { pathname } = useLocation();

  // 주소가 바뀌어도 쪽을 새로 받지 않으니, 맨 위로 올리는 일도 직접 한다.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      {!isConnected && (
        <p className="connection-note">
          <strong>연결 전</strong> · Supabase 주소와 키가 아직 없어요. 루트를 불러오거나 저장할 수
          없어요.
        </p>
      )}
      <main>
        <Outlet />
      </main>
      <Notice />
    </>
  );
}

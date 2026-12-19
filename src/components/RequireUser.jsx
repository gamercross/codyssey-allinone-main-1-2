import { useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useUser } from '../hooks/useUser.jsx';
import StatusMessage from './StatusMessage.jsx';

// 로그인해야 열리는 길을 감싼다. 막는 것은 표의 접근 규칙이고, 여기는 길 안내다.
export default function RequireUser() {
  const { isReady, user } = useUser();
  const { pathname } = useLocation();
  const [wasSignedIn, setWasSignedIn] = useState(false);
  if (user && !wasSignedIn) setWasSignedIn(true);

  if (!isReady) {
    return (
      <div className="section">
        <StatusMessage tone="loading" title="로그인을 확인하는 중이에요" />
      </div>
    );
  }
  if (!user && !wasSignedIn) return <Navigate to="/login" replace state={{ from: pathname }} />;

  // 쓰는 도중에 로그인이 풀리면 화면을 옮기지 않는다. 옮기면 쓰던 글이 사라진다.
  return (
    <>
      {!user && (
        <div className="section section-slim">
          <StatusMessage
            tone="error"
            title="로그인이 풀렸어요"
            text="쓰던 글은 아래에 그대로 있어요. 새 탭에서 다시 로그인한 뒤 저장해 주세요."
          >
            <Link className="button" to="/login" target="_blank">
              새 탭에서 로그인
            </Link>
          </StatusMessage>
        </div>
      )}
      <Outlet />
    </>
  );
}

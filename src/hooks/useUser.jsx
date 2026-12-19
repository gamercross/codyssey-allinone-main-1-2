import { createContext, useContext, useEffect, useState } from 'react';
import { watchUser } from '../lib/authApi.js';

// isReady가 false면 아직 모르는 때다. 「로그인 안 함」과 다르다.
const UNKNOWN = { isReady: false, user: null };
const UserContext = createContext(UNKNOWN);

// 머리 · 길 · 상세가 같이 쓰는 값이라 앱 맨 위에 둔다.
export function UserProvider({ children }) {
  const [state, setState] = useState(UNKNOWN);

  useEffect(
    () =>
      watchUser((user) =>
        // 로그인 표가 새로 나와도 같은 사람이면 다시 그리지 않는다.
        setState((now) =>
          now.isReady && now.user?.id === user?.id ? now : { isReady: true, user },
        ),
      ),
    [],
  );

  return <UserContext.Provider value={state}>{children}</UserContext.Provider>;
}

export const useUser = () => useContext(UserContext);

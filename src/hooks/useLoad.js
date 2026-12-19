import { useCallback, useEffect, useState } from 'react';
import { toAppError } from '../lib/errors.js';

const LOADING = { status: 'loading', data: null, error: null };

// 자료를 가져오는 동안의 세 상태(받는 중 · 됨 · 실패)를 맡는다.
// load는 부르는 쪽에서 useCallback으로 붙잡아 둔다. load가 바뀌면 다시 가져온다.
export function useLoad(load) {
  const [state, setState] = useState(LOADING);
  const [round, setRound] = useState(0);

  useEffect(() => {
    let isOld = false;
    setState(LOADING);
    load().then(
      (data) => !isOld && setState({ status: 'success', data, error: null }),
      (error) => !isOld && setState({ status: 'error', data: null, error: toAppError(error) }),
    );
    // 화면을 떠났거나 다른 것을 다시 가져오면, 늦게 온 옛 답은 버린다.
    return () => {
      isOld = true;
    };
  }, [load, round]);

  const reload = useCallback(() => setRound((n) => n + 1), []);
  return { ...state, reload };
}

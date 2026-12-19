import Button from './Button.jsx';
import StatusMessage from './StatusMessage.jsx';

const ERROR_TITLE = { disconnected: '연결 전이에요', 'not-found': '루트를 찾지 못했어요' };
// 다시 눌러도 달라질 것이 없는 실패
const NO_RETRY = ['disconnected', 'not-found'];

// 가져온 것(load)을 네 상태 가운데 하나로 그린다: 받는 중 · 실패 · 빔 · 됨.
// empty는 비었을 때 보여 줄 것, children은 자료를 받아 그리는 함수.
export default function DataView({ load, empty, children }) {
  const { status, data, error, reload } = load;

  if (status === 'loading') return <StatusMessage tone="loading" title="받는 중이에요" />;

  if (status === 'error') {
    return (
      <StatusMessage
        tone="error"
        title={ERROR_TITLE[error.kind] ?? '받지 못했어요'}
        text={error.message}
      >
        {!NO_RETRY.includes(error.kind) && <Button onClick={reload}>다시 시도</Button>}
        {error.kind === 'not-found' && <Button to="/routes">루트 목록으로</Button>}
      </StatusMessage>
    );
  }

  if (Array.isArray(data) && data.length === 0) return empty;
  return children(data);
}

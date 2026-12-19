// 받는 중 · 실패 · 빈 상태가 모두 이 모양으로 나온다. children은 다음에 누를 단추 자리.
export default function StatusMessage({ tone = 'empty', title, text, children }) {
  return (
    <div className={`status status-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <p className={tone === 'loading' ? 'status-title spinner' : 'status-title'}>{title}</p>
      {text && <p>{text}</p>}
      {children && <div className="status-actions">{children}</div>}
    </div>
  );
}

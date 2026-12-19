import { useNotice } from '../hooks/useNotice.jsx';

// 바깥 상자는 늘 있어야 화면을 읽어 주는 프로그램이 새 글을 알아챈다.
export default function Notice() {
  const { notice, hideNotice } = useNotice();
  return (
    <div className="notice-area" role="status" aria-label="알림">
      {notice && (
        <div className="notice">
          <p>{notice.text}</p>
          <button className="icon-button" type="button" onClick={hideNotice}>
            닫기
          </button>
        </div>
      )}
    </div>
  );
}

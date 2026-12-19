import { usePageTitle } from '../hooks/usePageTitle.js';

// 화면마다 같은 제목 자리. 브라우저 탭 이름도 같이 바꾼다.
export default function PageSection({ title, action, children }) {
  usePageTitle(title);
  return (
    <section className="section">
      <div className="section-head">
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </section>
  );
}

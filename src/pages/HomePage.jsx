import Button from '../components/Button.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function HomePage() {
  usePageTitle('첫 화면');
  return (
    <section className="hero">
      <h1>
        이번 시즌,
        <br />
        어떻게 키울까요
      </h1>
      <p>직업과 하루에 할 시간, 목표 레벨을 정하고 할 일을 적어 두는 노트예요.</p>
      <div className="button-row">
        <Button to="/routes">루트 보기</Button>
        <Button to="/routes/new" quiet>
          새로 쓰기
        </Button>
      </div>
    </section>
  );
}

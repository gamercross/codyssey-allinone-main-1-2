import { Link } from 'react-router-dom';
import Card from './Card.jsx';

// 목록과 미리보기가 같이 쓴다. to가 없으면 제목이 링크가 아니다.
export default function RouteCard({ title, job, dailyHours, targetLevel, plan, to }) {
  return (
    <Card>
      <h3>{to ? <Link to={to}>{title}</Link> : title}</h3>
      <p>
        {job} · 하루 {dailyHours}시간 · 목표 {targetLevel}레벨
      </p>
      <p className="card-plan">{plan}</p>
    </Card>
  );
}

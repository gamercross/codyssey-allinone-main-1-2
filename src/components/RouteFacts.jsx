import { formatTime } from '../lib/formatTime.js';
import Card from './Card.jsx';

export default function RouteFacts({ route }) {
  return (
    <Card>
      <dl className="facts">
        <div>
          <dt>직업</dt>
          <dd>{route.job}</dd>
        </div>
        <div>
          <dt>하루에 할 시간</dt>
          <dd>{route.dailyHours}시간</dd>
        </div>
        <div>
          <dt>목표 레벨</dt>
          <dd>{route.targetLevel}</dd>
        </div>
        <div className="facts-wide">
          <dt>할 일</dt>
          <dd className="plan">{route.plan}</dd>
        </div>
        <div>
          <dt>만든 때</dt>
          <dd>
            <time dateTime={route.createdAt}>{formatTime(route.createdAt)}</time>
          </dd>
        </div>
        <div>
          <dt>고친 때</dt>
          <dd>
            <time dateTime={route.updatedAt}>{formatTime(route.updatedAt)}</time>
          </dd>
        </div>
      </dl>
    </Card>
  );
}

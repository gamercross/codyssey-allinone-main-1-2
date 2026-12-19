import { useState } from 'react';
import Button from '../components/Button.jsx';
import DataView from '../components/DataView.jsx';
import PageSection from '../components/PageSection.jsx';
import RouteFilter from '../components/RouteFilter.jsx';
import RouteList from '../components/RouteList.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import { useRoutes } from '../hooks/useRoutes.js';
import { filterRoutes, jobsOf, NO_FILTER } from '../lib/filterRoutes.js';

export default function RouteListPage() {
  const load = useRoutes();
  const [filter, setFilter] = useState(NO_FILTER);

  const firstRoute = (
    <StatusMessage title="아직 적은 루트가 없어요" text="첫 루트를 적어 보세요.">
      <Button to="/routes/new">첫 루트 쓰기</Button>
    </StatusMessage>
  );

  return (
    <PageSection title="루트 목록" action={<Button to="/routes/new">새로 쓰기</Button>}>
      <DataView load={load} empty={firstRoute}>
        {(routes) => {
          const shown = filterRoutes(routes, filter);
          return (
            <>
              <RouteFilter filter={filter} jobs={jobsOf(routes)} onChange={setFilter} />
              {shown.length > 0 ? (
                <RouteList routes={shown} />
              ) : (
                <StatusMessage title="맞는 루트가 없어요" text="찾을 말이나 직업을 바꿔 보세요.">
                  <Button onClick={() => setFilter(NO_FILTER)}>모두 보기</Button>
                </StatusMessage>
              )}
            </>
          );
        }}
      </DataView>
    </PageSection>
  );
}

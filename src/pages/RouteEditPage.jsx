import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import DataView from '../components/DataView.jsx';
import PageSection from '../components/PageSection.jsx';
import RouteForm from '../components/RouteForm.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import { useNotice } from '../hooks/useNotice.jsx';
import { useRoute } from '../hooks/useRoute.js';
import { useUser } from '../hooks/useUser.jsx';
import { toValues } from '../lib/routeForm.js';
import { updateRoute } from '../lib/routesApi.js';

export default function RouteEditPage() {
  const { id } = useParams();
  const load = useRoute(id);
  const navigate = useNavigate();
  const { showNotice } = useNotice();
  const { user } = useUser();

  const handleSubmit = async (values) => {
    await updateRoute(id, values);
    showNotice('고친 루트를 저장했어요.');
    navigate(`/routes/${id}`, { replace: true });
  };

  return (
    <PageSection title="고치기">
      <DataView load={load}>
        {(route) =>
          // user가 없는 때는 쓰는 도중에 로그인이 풀린 것이다. 폼을 치우면 쓰던 글이 사라진다.
          !user || route.owner === user.id ? (
            <RouteForm
              key={route.id}
              initialValues={toValues(route)}
              submitLabel="고친 것 저장"
              onSubmit={handleSubmit}
            />
          ) : (
            <StatusMessage
              title="고칠 수 없는 루트예요"
              text="이 루트를 쓴 사람만 고치거나 지울 수 있어요."
            >
              <Button to={`/routes/${id}`}>루트 보기</Button>
            </StatusMessage>
          )
        }
      </DataView>
    </PageSection>
  );
}

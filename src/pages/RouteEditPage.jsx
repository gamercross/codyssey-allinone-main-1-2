import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import DataView from '../components/DataView.jsx';
import PageSection from '../components/PageSection.jsx';
import RouteForm from '../components/RouteForm.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import { useNotice } from '../hooks/useNotice.jsx';
import { useRoute } from '../hooks/useRoute.js';
import { toValues } from '../lib/routeForm.js';
import { updateRoute } from '../lib/routesApi.js';

export default function RouteEditPage() {
  const { id } = useParams();
  const load = useRoute(id);
  const navigate = useNavigate();
  const { showNotice } = useNotice();

  const handleSubmit = async (values) => {
    await updateRoute(id, values);
    showNotice('고친 루트를 저장했어요.');
    navigate(`/routes/${id}`, { replace: true });
  };

  return (
    <PageSection title="고치기">
      <DataView load={load}>
        {(route) =>
          route.isMine ? (
            <RouteForm
              key={route.id}
              initialValues={toValues(route)}
              submitLabel="고친 것 저장"
              onSubmit={handleSubmit}
            />
          ) : (
            <StatusMessage
              title="고칠 수 없는 루트예요"
              text="이 루트를 쓴 브라우저에서만 고치거나 지울 수 있어요."
            >
              <Button to={`/routes/${id}`}>루트 보기</Button>
            </StatusMessage>
          )
        }
      </DataView>
    </PageSection>
  );
}

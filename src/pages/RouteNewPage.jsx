import { useNavigate } from 'react-router-dom';
import PageSection from '../components/PageSection.jsx';
import RouteForm from '../components/RouteForm.jsx';
import { useNotice } from '../hooks/useNotice.jsx';
import { EMPTY_VALUES } from '../lib/routeForm.js';
import { createRoute } from '../lib/routesApi.js';

export default function RouteNewPage() {
  const navigate = useNavigate();
  const { showNotice } = useNotice();

  const handleSubmit = async (values) => {
    const route = await createRoute(values);
    showNotice('새 루트를 저장했어요.');
    navigate(`/routes/${route.id}`, { replace: true });
  };

  return (
    <PageSection title="새로 쓰기">
      <RouteForm initialValues={EMPTY_VALUES} submitLabel="저장" onSubmit={handleSubmit} />
    </PageSection>
  );
}

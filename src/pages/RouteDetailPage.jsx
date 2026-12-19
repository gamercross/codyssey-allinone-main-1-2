import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import DataView from '../components/DataView.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import PageSection from '../components/PageSection.jsx';
import RouteFacts from '../components/RouteFacts.jsx';
import { useNotice } from '../hooks/useNotice.jsx';
import { useRoute } from '../hooks/useRoute.js';
import { useUser } from '../hooks/useUser.jsx';
import { deleteRoute } from '../lib/routesApi.js';

export default function RouteDetailPage() {
  const { id } = useParams();
  const load = useRoute(id);
  const navigate = useNavigate();
  const { showNotice } = useNotice();
  const { user } = useUser();

  const handleDelete = async () => {
    await deleteRoute(id);
    showNotice('루트를 지웠어요.');
    navigate('/routes', { replace: true });
  };

  return (
    <PageSection
      title={load.data?.title ?? '루트'}
      action={
        <Button to="/routes" quiet>
          목록으로
        </Button>
      }
    >
      <DataView load={load}>
        {(route) => (
          <>
            <RouteFacts route={route} />
            {route.owner === user?.id ? (
              <div className="button-row">
                <Button to={`/routes/${id}/edit`}>고치기</Button>
                <DeleteButton
                  question="이 루트를 지울까요? 지우면 되돌릴 수 없어요."
                  onDelete={handleDelete}
                />
              </div>
            ) : (
              <p className="section-note">
                이 루트를 쓴 사람만 고치거나 지울 수 있어요.
                {!user && (
                  <>
                    {' '}
                    내가 쓴 루트라면{' '}
                    <Link to="/login" state={{ from: `/routes/${id}` }}>
                      로그인
                    </Link>
                    해 주세요.
                  </>
                )}
              </p>
            )}
          </>
        )}
      </DataView>
    </PageSection>
  );
}

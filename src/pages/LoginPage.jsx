import { Link, Navigate, useLocation } from 'react-router-dom';
import AccountForm from '../components/AccountForm.jsx';
import PageSection from '../components/PageSection.jsx';
import { useUser } from '../hooks/useUser.jsx';
import { validateLogin } from '../lib/accountForm.js';
import { signIn } from '../lib/authApi.js';

export default function LoginPage() {
  const { state } = useLocation();
  const { user } = useUser();

  // 로그인되면 user가 바뀌고, 이 줄이 가려던 곳으로 보낸다.
  if (user) return <Navigate to={state?.from ?? '/routes'} replace />;

  return (
    <PageSection title="로그인">
      {state?.from && <p className="section-lead">로그인하면 가려던 화면으로 바로 가요.</p>}
      <AccountForm
        label="로그인"
        busyLabel="로그인하는 중"
        failTitle="로그인하지 못했어요"
        passwordAutoComplete="current-password"
        validate={validateLogin}
        onSubmit={signIn}
      />
      <p className="section-note">
        처음이라면{' '}
        <Link to="/signup" state={state}>
          가입하기
        </Link>
      </p>
    </PageSection>
  );
}

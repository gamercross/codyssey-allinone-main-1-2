import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import AccountForm from '../components/AccountForm.jsx';
import Button from '../components/Button.jsx';
import PageSection from '../components/PageSection.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import { useUser } from '../hooks/useUser.jsx';
import { MIN_PASSWORD, validateSignUp } from '../lib/accountForm.js';
import { signUp } from '../lib/authApi.js';

export default function SignUpPage() {
  const { state } = useLocation();
  const { user } = useUser();
  const [isWaiting, setIsWaiting] = useState(false);

  if (user) return <Navigate to={state?.from ?? '/routes'} replace />;

  const handleSubmit = async (values) => {
    await signUp(values);
    setIsWaiting(true);
  };

  if (isWaiting) {
    // 새 이메일이든 이미 가입한 이메일이든 같은 글을 보여 준다.
    return (
      <PageSection title="가입하기">
        <StatusMessage
          title="메일을 확인해 주세요"
          text="새로 가입하는 주소라면 확인 메일이 가요. 메일의 링크를 누르면 가입이 끝나요. 오지 않으면 스팸함도 봐 주세요."
        >
          <Button to="/login" state={state}>
            로그인으로
          </Button>
        </StatusMessage>
      </PageSection>
    );
  }

  return (
    <PageSection title="가입하기">
      <AccountForm
        label="가입하기"
        busyLabel="가입하는 중"
        failTitle="가입하지 못했어요"
        passwordHint={`${MIN_PASSWORD}자 이상이면 돼요.`}
        passwordAutoComplete="new-password"
        validate={validateSignUp}
        onSubmit={handleSubmit}
      />
      <p className="section-note">
        이미 가입했다면{' '}
        <Link to="/login" state={state}>
          로그인
        </Link>
      </p>
    </PageSection>
  );
}

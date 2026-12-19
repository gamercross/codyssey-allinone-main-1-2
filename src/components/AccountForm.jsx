import { useForm } from '../hooks/useForm.js';
import { EMPTY_ACCOUNT } from '../lib/accountForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import StatusMessage from './StatusMessage.jsx';

// 로그인과 가입이 같이 쓴다. 다른 것은 막는 규칙 · 글 · 냈을 때 할 일이다.
export default function AccountForm({
  label,
  busyLabel,
  failTitle,
  passwordHint,
  passwordAutoComplete,
  validate,
  onSubmit,
}) {
  const { isSending, sendError, fieldProps, formProps } = useForm({
    initialValues: EMPTY_ACCOUNT,
    validate,
    onSubmit,
  });

  return (
    <form className="form form-narrow" {...formProps}>
      <Field label="이메일" type="email" autoComplete="email" {...fieldProps('email')} />
      <Field
        label="비밀번호"
        type="password"
        hint={passwordHint}
        autoComplete={passwordAutoComplete}
        {...fieldProps('password')}
      />
      {sendError && <StatusMessage tone="error" title={failTitle} text={sendError.message} />}
      <Button type="submit" busy={isSending}>
        {isSending ? busyLabel : label}
      </Button>
    </form>
  );
}

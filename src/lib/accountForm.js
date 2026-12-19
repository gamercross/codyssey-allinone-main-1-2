// 서버의 기본 한계는 6자다. 가입할 때만 더 길게 받는다.
export const MIN_PASSWORD = 8;

export const EMPTY_ACCOUNT = { email: '', password: '' };

const pickWrong = (checked) =>
  Object.fromEntries(Object.entries(checked).filter(([, message]) => message));

function checkEmail(email) {
  if (email.trim() === '') return '이메일을 적어 주세요.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return '이메일 꼴이 아니에요. 예: name@example.com';
  return null;
}

export const validateLogin = ({ email, password }) =>
  pickWrong({
    email: checkEmail(email),
    password: password === '' ? '비밀번호를 적어 주세요.' : null,
  });

export const validateSignUp = ({ email, password }) =>
  pickWrong({
    email: checkEmail(email),
    password: password.length < MIN_PASSWORD ? `${MIN_PASSWORD}자 이상으로 적어 주세요.` : null,
  });

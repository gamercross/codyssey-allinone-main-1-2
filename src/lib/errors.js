// 서버와 브라우저가 주는 여러 꼴의 오류를, 화면이 쓸 { kind, message } 하나로 바꾼다.
const TEXT = {
  disconnected: '아직 Supabase에 연결하지 않았어요. 주소와 키를 넣으면 쓸 수 있어요.',
  'not-found': '이 주소의 루트가 없어요. 지워졌거나 주소가 틀렸을 수 있어요.',
  denied: '이 루트를 쓴 사람만 고치거나 지울 수 있어요.',
  'signed-out': '로그인이 풀렸어요. 다시 로그인한 뒤 해 주세요.',
  setup: '서버 준비가 덜 됐어요. 표를 만드는 SQL과 이메일 로그인 설정을 확인해 주세요.',
  invalid: '서버가 받을 수 없는 값이 있어요. 칸을 다시 확인해 주세요.',
  busy: '요청이 한꺼번에 몰렸어요. 잠시 뒤에 다시 해 주세요.',
  // 가입한 이메일인지 알려 주지 않으려고, 둘 가운데 무엇이 틀렸는지 말하지 않는다.
  'wrong-login': '이메일이나 비밀번호가 맞지 않아요.',
  unconfirmed: '아직 메일 확인이 끝나지 않았어요. 받은 메일의 링크를 누른 뒤 로그인해 주세요.',
  'mail-limit': '메일을 너무 자주 보냈어요. 한 시간쯤 뒤에 다시 해 주세요.',
  'mail-closed':
    '지금은 정해진 주소로만 확인 메일을 보낼 수 있어서, 이 주소로는 가입을 끝낼 수 없어요. 읽기는 로그인 없이도 돼요.',
  'bad-email': '이 주소로는 가입할 수 없어요. 이메일을 다시 확인해 주세요.',
  'weak-password': '비밀번호가 너무 쉬워요. 더 길거나 덜 흔한 것으로 바꿔 주세요.',
  unknown: '서버와 이야기하지 못했어요. 인터넷을 확인하고 다시 해 주세요.',
};

const KIND_BY_CODE = {
  42501: 'signed-out', // 로그인한 사람에게만 준 권한이 없음
  PGRST301: 'signed-out', // 로그인 표가 깨졌거나 때가 지남
  PGRST303: 'signed-out',
  session_expired: 'signed-out',
  session_not_found: 'signed-out',
  refresh_token_not_found: 'signed-out',
  23514: 'invalid', // 표의 check에 걸림
  '42P01': 'setup', // 표가 없음
  PGRST205: 'setup', // 표가 없음
  email_provider_disabled: 'setup',
  signup_disabled: 'setup',
  over_request_rate_limit: 'busy',
  invalid_credentials: 'wrong-login',
  email_not_confirmed: 'unconfirmed',
  over_email_send_rate_limit: 'mail-limit',
  email_address_not_authorized: 'mail-closed',
  email_address_invalid: 'bad-email',
  weak_password: 'weak-password',
};

export class AppError extends Error {
  constructor(kind) {
    super(TEXT[kind]);
    this.name = 'AppError';
    this.kind = kind;
  }
}

export function toAppError(error) {
  if (error instanceof AppError) return error;
  return new AppError(KIND_BY_CODE[error?.code] ?? 'unknown');
}

// 서버와 브라우저가 주는 여러 꼴의 오류를, 화면이 쓸 { kind, message } 하나로 바꾼다.
const TEXT = {
  disconnected: '아직 Supabase에 연결하지 않았어요. 주소와 키를 넣으면 쓸 수 있어요.',
  'not-found': '이 주소의 루트가 없어요. 지워졌거나 주소가 틀렸을 수 있어요.',
  denied: '이 루트를 쓴 브라우저에서만 고치거나 지울 수 있어요.',
  setup: '서버 준비가 덜 됐어요. 표를 만드는 SQL과 익명 로그인 설정을 확인해 주세요.',
  invalid: '서버가 받을 수 없는 값이 있어요. 칸을 다시 확인해 주세요.',
  busy: '요청이 한꺼번에 몰렸어요. 잠시 뒤에 다시 해 주세요.',
  unknown: '서버와 이야기하지 못했어요. 인터넷을 확인하고 다시 해 주세요.',
};

const KIND_BY_CODE = {
  PGRST116: 'not-found', // 한 줄을 달라고 했는데 0줄
  '22P02': 'not-found', // 주소의 번호가 숫자가 아님
  '22003': 'not-found', // 주소의 번호가 너무 큼
  42501: 'denied', // 접근 규칙이 막음
  23514: 'invalid', // 표의 check에 걸림
  '42P01': 'setup', // 표가 없음
  PGRST205: 'setup', // 표가 없음
  anonymous_provider_disabled: 'setup',
  over_request_rate_limit: 'busy',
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

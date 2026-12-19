// 가입 · 로그인 · 로그아웃은 모두 이 파일을 지난다.
import { connection, send, supabase } from './supabase.js';

// 이미 가입한 이메일이라는 답. 화면에는 처음 가입할 때와 똑같이 보인다.
const ALREADY_JOINED = ['user_already_exists', 'email_exists'];

export async function signUp({ email, password }) {
  const { data, error } = await connection().auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: window.location.origin },
  });
  if (ALREADY_JOINED.includes(error?.code)) return;
  await send({ data, error });
}

export async function signIn({ email, password }) {
  await send(connection().auth.signInWithPassword({ email: email.trim(), password }));
}

// local: 이 브라우저만 나간다. 다른 기기의 로그인은 그대로 둔다.
export async function signOut() {
  await connection().auth.signOut({ scope: 'local' });
}

// 켤 때 한 번, 그 뒤로는 로그인이 바뀔 때마다 알려 준다. 돌려준 함수를 부르면 그만 듣는다.
export function watchUser(onChange) {
  if (!supabase) {
    onChange(null);
    return () => {};
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    onChange(session ? { id: session.user.id, email: session.user.email } : null);
  });
  return () => data.subscription.unsubscribe();
}

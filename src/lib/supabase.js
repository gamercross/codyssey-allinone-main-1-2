import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// 비밀 키는 브라우저에 두면 안 된다. 잘못 넣었으면 연결하지 않는다.
const isSecretKey = Boolean(key?.startsWith('sb_secret_'));

// 주소나 키가 없으면 null. 다른 저장 자리로 몰래 바꾸지 않고, 화면이 「연결 전」이라고 말한다.
export const supabase = url && key && !isSecretKey ? createClient(url, key) : null;
export const isConnected = supabase !== null;

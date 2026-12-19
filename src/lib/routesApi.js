// 루트를 서버에서 가져오고 바꾸는 일은 모두 이 파일을 지난다. 화면은 Supabase를 모른다.
import { AppError, toAppError } from './errors.js';
import { supabase } from './supabase.js';

const TABLE = 'routes';
const COLUMNS = 'id, title, job, daily_hours, target_level, plan, created_at, updated_at, owner';

// 표의 이름(daily_hours)과 화면의 이름(dailyHours)을 여기서만 바꾼다.
const fromRow = (row) => ({
  id: row.id,
  title: row.title,
  job: row.job,
  dailyHours: row.daily_hours,
  targetLevel: row.target_level,
  plan: row.plan,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  owner: row.owner,
});

const toRow = (values) => ({
  title: values.title.trim(),
  job: values.job.trim(),
  daily_hours: Number(values.dailyHours),
  target_level: Number(values.targetLevel),
  plan: values.plan.trim(),
});

function connection() {
  if (!supabase) throw new AppError('disconnected');
  return supabase;
}

// supabase-js는 실패해도 던지지 않고 { data, error }로 준다. 실패를 확인하고 던지는 곳을 여기 하나로 둔다.
async function send(query) {
  const { data, error } = await query;
  if (error) throw toAppError(error);
  return data;
}

async function getUserId(client) {
  const { data, error } = await client.auth.getSession();
  if (error) throw toAppError(error);
  return data.session?.user.id ?? null;
}

// 처음 쓸 때 이 브라우저에 익명 번호를 하나 받는다. 서버는 그 번호로 누가 쓴 루트인지 안다.
async function ensureUser(client) {
  if (await getUserId(client)) return;
  const { error } = await client.auth.signInAnonymously();
  if (error) throw toAppError(error);
}

export async function listRoutes() {
  const query = connection()
    .from(TABLE)
    .select(COLUMNS)
    .order('updated_at', { ascending: false })
    .retry(false);
  return (await send(query)).map(fromRow);
}

// 없는 루트는 흔한 일이다. single()은 0줄을 서버 오류(406)로 만들어서, 0줄이면 null을 주는 maybeSingle()을 쓴다.
export async function getRoute(id) {
  const client = connection();
  // 주소의 번호는 사람이 고칠 수 있다. 번호가 아니면 서버에 묻지 않는다.
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id))) throw new AppError('not-found');
  const query = client.from(TABLE).select(COLUMNS).eq('id', id).retry(false).maybeSingle();
  const row = await send(query);
  if (!row) throw new AppError('not-found');
  const route = fromRow(row);
  const userId = await getUserId(client);
  return { ...route, isMine: route.owner === userId };
}

export async function createRoute(values) {
  const client = connection();
  await ensureUser(client);
  return fromRow(await send(client.from(TABLE).insert(toRow(values)).select(COLUMNS).single()));
}

// 남의 루트를 고치거나 지우려 하면 서버는 오류 대신 「바뀐 것 0줄」을 준다. 그래서 줄 수를 직접 본다.
function onlyRow(rows) {
  if (rows.length === 0) throw new AppError('denied');
  return rows[0];
}

export async function updateRoute(id, values) {
  const query = connection().from(TABLE).update(toRow(values)).eq('id', id).select(COLUMNS);
  return fromRow(onlyRow(await send(query)));
}

export async function deleteRoute(id) {
  onlyRow(await send(connection().from(TABLE).delete().eq('id', id).select('id')));
}

// 폼의 칸과 막는 규칙. 같은 한계를 supabase/1_routes.sql의 check에도 적었다.
export const LIMITS = {
  title: 60,
  job: 30,
  plan: 2000,
  hours: { min: 0.5, max: 24, step: 0.5 },
  level: { min: 1, max: 300 },
};

export const EMPTY_VALUES = { title: '', job: '', dailyHours: '', targetLevel: '', plan: '' };

export const toValues = (route) => ({
  title: route.title,
  job: route.job,
  dailyHours: String(route.dailyHours),
  targetLevel: String(route.targetLevel),
  plan: route.plan,
});

function checkText(text, max, emptyMessage) {
  const length = text.trim().length;
  if (length === 0) return emptyMessage;
  if (length > max) return `${max}자까지 적을 수 있어요. 지금 ${length}자예요.`;
  return null;
}

function checkHours(text) {
  const { min, max, step } = LIMITS.hours;
  if (text.trim() === '') return '하루에 할 시간을 적어 주세요.';
  const hours = Number(text);
  if (!(hours >= min && hours <= max)) return `${min}에서 ${max} 사이로 적어 주세요.`;
  if (!Number.isInteger(hours / step)) return '30분(0.5) 단위로 적어 주세요.';
  return null;
}

function checkLevel(text) {
  const { min, max } = LIMITS.level;
  if (text.trim() === '') return '목표 레벨을 적어 주세요.';
  const level = Number(text);
  if (!Number.isInteger(level) || level < min || level > max) {
    return `${min}에서 ${max} 사이의 정수로 적어 주세요.`;
  }
  return null;
}

// 틀린 칸만 담아 돌려준다. 빈 객체면 내도 된다.
export function validateRoute(values) {
  const checked = {
    title: checkText(values.title, LIMITS.title, '제목을 적어 주세요.'),
    job: checkText(values.job, LIMITS.job, '직업을 적어 주세요.'),
    dailyHours: checkHours(values.dailyHours),
    targetLevel: checkLevel(values.targetLevel),
    plan: checkText(values.plan, LIMITS.plan, '할 일을 적어 주세요.'),
  };
  return Object.fromEntries(Object.entries(checked).filter(([, message]) => message));
}

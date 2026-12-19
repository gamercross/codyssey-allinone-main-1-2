const format = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

export const formatTime = (isoText) => format.format(new Date(isoText));

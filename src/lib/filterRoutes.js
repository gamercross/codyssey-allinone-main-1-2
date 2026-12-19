export const NO_FILTER = { text: '', job: '' };

export const jobsOf = (routes) =>
  [...new Set(routes.map((route) => route.job))].sort((a, b) => a.localeCompare(b, 'ko'));

export function filterRoutes(routes, { text, job }) {
  const word = text.trim().toLowerCase();
  return routes.filter(
    (route) =>
      (job === '' || route.job === job) &&
      `${route.title} ${route.plan}`.toLowerCase().includes(word),
  );
}

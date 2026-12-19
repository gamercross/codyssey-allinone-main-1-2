import { useCallback } from 'react';
import { getRoute } from '../lib/routesApi.js';
import { useLoad } from './useLoad.js';

export function useRoute(id) {
  const load = useCallback(() => getRoute(id), [id]);
  return useLoad(load);
}

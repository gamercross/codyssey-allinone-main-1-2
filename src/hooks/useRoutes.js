import { listRoutes } from '../lib/routesApi.js';
import { useLoad } from './useLoad.js';

export const useRoutes = () => useLoad(listRoutes);

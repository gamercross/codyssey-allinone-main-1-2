import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { NoticeProvider } from './hooks/useNotice.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RouteDetailPage from './pages/RouteDetailPage.jsx';
import RouteEditPage from './pages/RouteEditPage.jsx';
import RouteListPage from './pages/RouteListPage.jsx';
import RouteNewPage from './pages/RouteNewPage.jsx';

export default function App() {
  return (
    <NoticeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="routes" element={<RouteListPage />} />
          <Route path="routes/new" element={<RouteNewPage />} />
          <Route path="routes/:id" element={<RouteDetailPage />} />
          <Route path="routes/:id/edit" element={<RouteEditPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </NoticeProvider>
  );
}

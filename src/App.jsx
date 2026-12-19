import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RequireUser from './components/RequireUser.jsx';
import { NoticeProvider } from './hooks/useNotice.jsx';
import { UserProvider } from './hooks/useUser.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RouteDetailPage from './pages/RouteDetailPage.jsx';
import RouteEditPage from './pages/RouteEditPage.jsx';
import RouteListPage from './pages/RouteListPage.jsx';
import RouteNewPage from './pages/RouteNewPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';

export default function App() {
  return (
    <UserProvider>
      <NoticeProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="routes" element={<RouteListPage />} />
            <Route path="routes/:id" element={<RouteDetailPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignUpPage />} />
            <Route element={<RequireUser />}>
              <Route path="routes/new" element={<RouteNewPage />} />
              <Route path="routes/:id/edit" element={<RouteEditPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </NoticeProvider>
    </UserProvider>
  );
}

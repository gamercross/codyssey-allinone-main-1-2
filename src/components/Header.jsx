import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme.js';
import { useUser } from '../hooks/useUser.jsx';
import { signOut } from '../lib/authApi.js';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isReady, user } = useUser();
  const navigate = useNavigate();
  const closeMenu = () => setIsMenuOpen(false);

  const handleSignOut = () => {
    closeMenu();
    navigate('/routes');
    signOut();
  };

  return (
    <header className="site-header">
      <nav className="nav" aria-label="주 메뉴">
        <NavLink className="logo" to="/" end onClick={closeMenu}>
          내 루트 노트
        </NavLink>
        {isReady &&
          (user ? (
            <button className="icon-button account-button" type="button" onClick={handleSignOut}>
              로그아웃
            </button>
          ) : (
            <Link className="icon-button account-button" to="/login" onClick={closeMenu}>
              로그인
            </Link>
          ))}
        <button className="icon-button theme-button" type="button" onClick={toggleTheme}>
          {theme === 'dark' ? '밝게' : '어둡게'}
        </button>
        <button
          className="icon-button menu-button"
          type="button"
          aria-controls="menu"
          aria-expanded={isMenuOpen}
          aria-label="메뉴"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          ☰
        </button>
        <ul className={isMenuOpen ? 'menu active' : 'menu'} id="menu" onClick={closeMenu}>
          <li>
            <NavLink to="/" end>
              첫 화면
            </NavLink>
          </li>
          <li>
            <NavLink to="/routes" end>
              루트 목록
            </NavLink>
          </li>
          <li>
            <NavLink to="/routes/new">새로 쓰기</NavLink>
          </li>
          {user && <li className="account-email">{user.email}</li>}
        </ul>
      </nav>
    </header>
  );
}

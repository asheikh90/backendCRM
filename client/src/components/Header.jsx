import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Header({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">ForgeHQ CRM</div>
          
          <nav className="nav">
            <Link to="/" className={isActive('/')}>Dashboard</Link>
            <Link to="/leads" className={isActive('/leads')}>Leads</Link>
            <Link to="/follow-up" className={isActive('/follow-up')}>Follow-up</Link>
          </nav>
          
          <div className="user-info">
            <span>Welcome, {user.username}</span>
            <button onClick={onLogout} className="btn btn-secondary btn-sm">
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

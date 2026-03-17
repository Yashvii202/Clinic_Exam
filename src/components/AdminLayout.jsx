import React from 'react';
import { useNavigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="admin-container">
      <aside className="admin-sidebar" style={{ width: '250px', background: '#2c3e50', color: 'white', height: '100vh', position: 'fixed', left: 0, top: 0 }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #34495e' }}>
          <h2>Admin Panel</h2>
        </div>
        <nav style={{ padding: '20px 0' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li>
              <Link 
                to="/admin" 
                style={{ 
                  display: 'block', padding: '15px 20px', color: 'white', textDecoration: 'none',
                  background: location.pathname === '/admin' ? '#34495e' : 'transparent'
                }}
              >
                Clinic Info
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/users" 
                style={{ 
                  display: 'block', padding: '15px 20px', color: 'white', textDecoration: 'none',
                  background: location.pathname.startsWith('/admin/users') ? '#34495e' : 'transparent'
                }}
              >
                Manage Users
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      <div style={{ marginLeft: '250px', display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <header className="admin-header" style={{ padding: '20px', background: 'white', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>Dashboard</h1>
          <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontWeight: '500', color: '#555' }}>
              Welcome, {user?.name || 'Admin'}
            </span>
            <button 
              onClick={handleLogout} 
              className="logout-btn"
              style={{
                padding: '8px 16px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="admin-content" style={{ padding: '20px', background: '#f8f9fa', flex: 1, overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

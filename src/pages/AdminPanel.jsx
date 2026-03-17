import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminPanel = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Admin Panel</h1>
        <div className="user-info">
          <span>Admin: {user?.name || 'Admin'}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <aside className="admin-sidebar">
        <nav>
          <ul>
            <li><a href="#users">User Management</a></li>
            <li><a href="#clinics">Clinic Settings</a></li>
            <li><a href="#reports">Reports</a></li>
            <li><a href="#audit">Audit Logs</a></li>
          </ul>
        </nav>
      </aside>

      <main className="admin-content">
        <div className="admin-card">
          <h2>System Statistics</h2>
          <p>Overall system metrics and statistics</p>
        </div>

        <div className="admin-card">
          <h2>User Management</h2>
          <p>Manage system users and permissions</p>
        </div>

        <div className="admin-card">
          <h2>Clinic Configuration</h2>
          <p>Configure clinic settings and schedules</p>
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PatientPanel from './patient/PatientPanel';
import DoctorPanel from './doctor/DoctorPanel';
import ReceptionistPanel from './receptionist/ReceptionistPanel';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderDashboardContent = () => {
    const role = user?.role?.toLowerCase();

    switch (role) {
      case 'patient':
        return <PatientPanel />;
      case 'doctor':
        return <DoctorPanel />;
      case 'receptionist':
        return <ReceptionistPanel />;
      default:
        return (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <h2>Welcome to Clinic Queue</h2>
            <p>Your role ({user?.role}) does not have a designated dashboard view yet.</p>
          </div>
        );
    }
  };

  return (
    <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', fontFamily: '"Inter", "Segoe UI", sans-serif' }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 30px',
        backgroundColor: 'white',
        borderBottom: '1px solid #e0e6ed',
        boxShadow: '0 2px 5px rgba(0,0,0,0.02)'
      }}>
        <h1 style={{ margin: 0, fontSize: '20px', color: '#2c3e50' }}>Clinic Queue System</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: '600', color: '#34495e', fontSize: '14px' }}>{user?.name || 'User'}</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d' }}>{user?.role || 'Role'}</div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              cursor: 'pointer',
              backgroundColor: 'transparent',
              border: '1px solid #e74c3c',
              color: '#c0392b',
              borderRadius: '6px',
              fontWeight: '600',
              fontSize: '13px',
              transition: 'background-color 0.2s, color 0.2s'
            }}
            onMouseOver={(e) => { e.target.style.backgroundColor = '#e74c3c'; e.target.style.color = 'white'; }}
            onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#c0392b'; }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {renderDashboardContent()}
      </main>
    </div>
  );
};

export default Dashboard;

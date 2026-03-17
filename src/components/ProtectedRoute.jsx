import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, token, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div style={{ padding: '20px' }}>Loading...</div>;
    }

    if (!token || !user) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    const userRole = user.role || '';
    
    const isAllowed = allowedRoles 
        ? allowedRoles.some(role => role.toLowerCase() === userRole.toLowerCase())
        : true;

    if (!isAllowed) {
        if (userRole.toLowerCase() === 'admin' && !location.pathname.startsWith('/admin')) {
            return <Navigate to="/admin" replace />;
        }
        
        if (userRole.toLowerCase() !== 'admin' && location.pathname.startsWith('/admin')) {
            return <Navigate to="/dashboard" replace />;
        }
        
        return (
            <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
                <h2>Unauthorized Access</h2>
                <p>You do not have permission to view this page.</p>
                <p>Role: <strong>{userRole}</strong></p>
                <button 
                  onClick={() => window.location.href = '/'}
                  style={{ padding: '8px 16px', marginTop: '20px', cursor: 'pointer' }}
                >
                  Return to Home
                </button>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;

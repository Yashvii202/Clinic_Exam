import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

const ClinicInfo = () => {
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClinicInfo = async () => {
      try {
        const response = await api.get('/admin/clinic');
        setClinic(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch clinic info');
      } finally {
        setLoading(false);
      }
    };

    fetchClinicInfo();
  }, []);

  if (loading) return <div>Loading clinic information...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
  if (!clinic) return <div>No clinic information found.</div>;

  return (
    <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2 style={{ marginTop: 0, color: '#2c3e50' }}>Clinic Profile</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '15px', marginTop: '20px' }}>
        <strong>Clinic Name:</strong>
        <span>{clinic.name}</span>

        <strong>Clinic Code:</strong>
        <span style={{ fontFamily: 'monospace', background: '#f8f9fa', padding: '2px 6px', borderRadius: '4px' }}>
          {clinic.code}
        </span>


      </div>
    </div>
  );
};

export default ClinicInfo;

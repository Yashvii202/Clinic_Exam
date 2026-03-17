import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const ReceptionistPanel = () => {
  const [queue, setQueue] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/queue?date=${date}`);
      setQueue(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [date]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/queue/${id}`, { status });
      fetchQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Receptionist Dashboard - Daily Queue</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginRight: '10px' }}>Select Date:</label>
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button 
          onClick={fetchQueue}
          style={{ marginLeft: '10px', padding: '8px 16px', cursor: 'pointer', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          Refresh
        </button>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '15px' }}>{error}</div>}

      {loading ? (
        <div>Loading queue...</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Token Number</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Patient Name</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Status</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>No patients in queue for this date.</td>
              </tr>
            ) : (
              queue.map((entry) => (
                <tr key={entry.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{entry.tokenNumber}</td>
                  <td style={{ padding: '12px' }}>{entry.appointment?.patient?.name || 'Unknown'}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ 
                      padding: '4px 8px', borderRadius: '12px', fontSize: '13px',
                      background: entry.status === 'waiting' ? '#f39c12' : entry.status === 'in_progress' ? '#3498db' : entry.status === 'done' ? '#2ecc71' : '#e74c3c',
                      color: 'white'
                    }}>
                      {entry.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {entry.status === 'waiting' && (
                      <>
                        <button onClick={() => handleUpdateStatus(entry.id, 'in-progress')} style={{ marginRight: '5px', padding: '5px 10px', background: '#3498db', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>In Progress</button>
                        <button onClick={() => handleUpdateStatus(entry.id, 'skipped')} style={{ padding: '5px 10px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Skip</button>
                      </>
                    )}
                    {(entry.status === 'in_progress' || entry.status === 'in-progress') && (
                      <button onClick={() => handleUpdateStatus(entry.id, 'done')} style={{ padding: '5px 10px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Mark Done</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ReceptionistPanel;

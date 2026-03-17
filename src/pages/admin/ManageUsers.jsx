import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Receptionist' });
  const [createMsg, setCreateMsg] = useState({ type: '', text: '' });
  const [creating, setCreating] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateMsg({ type: '', text: '' });
    
    try {
      const payload = { ...newUser, role: newUser.role.toLowerCase() };
      await api.post('/admin/users', payload);
      setCreateMsg({ type: 'success', text: 'User created successfully!' });
      setNewUser({ name: '', email: '', password: '', role: 'Receptionist' });
      fetchUsers();
    } catch (err) {
      console.error("CREATE USER ERROR:", err.response?.data);
      let errorMsg = 'Failed to create user';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') errorMsg = err.response.data;
        else if (err.response.data.message) errorMsg = err.response.data.message;
        else if (err.response.data.error) errorMsg = err.response.data.error;
        else errorMsg = JSON.stringify(err.response.data);
      }
      setCreateMsg({ type: 'error', text: errorMsg });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <h2 style={{ margin: '0 0 20px 0', color: '#2c3e50' }}>Manage Users</h2>

      {/* CREATE USER SECTION */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Add New User</h3>
        
        {createMsg.text && (
          <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', background: createMsg.type === 'error' ? '#fdecea' : '#eafaf1', color: createMsg.type === 'error' ? '#e74c3c' : '#2ecc71' }}>
            {createMsg.text}
          </div>
        )}

        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '0.9rem', color: '#555' }}>Name</label>
            <input type="text" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} placeholder="John Doe" />
          </div>
          
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '0.9rem', color: '#555' }}>Email</label>
            <input type="email" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} placeholder="user@clinic.com" />
          </div>
          
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '0.9rem', color: '#555' }}>Password</label>
            <input type="password" required value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} placeholder="********" />
          </div>
          
          <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '0.9rem', color: '#555' }}>Role</label>
            <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
              <option value="Receptionist">Receptionist</option>
              <option value="Doctor">Doctor</option>
              <option value="Patient">Patient</option>
            </select>
          </div>
          
          <div style={{ flex: '0 0 auto' }}>
            <button type="submit" disabled={creating} style={{ padding: '10px 24px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
              {creating ? 'Adding...' : 'Add User'}
            </button>
          </div>
        </form>
      </div>

      {/* USER LIST SECTION */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Current Users</h3>
        
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#777' }}>Loading users...</div>
        ) : error ? (
          <div style={{ color: '#e74c3c', padding: '10px', background: '#fdecea', border: '1px solid #fadbd8', borderRadius: '4px' }}>Error: {error}</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd', color: '#555' }}>Name</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd', color: '#555' }}>Email</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd', color: '#555' }}>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ padding: '30px', textAlign: 'center', color: '#777' }}>No users found for this clinic.</td>
                </tr>
              ) : (
                users.map(u => (
                  <tr key={u.id || u.email} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{u.name}</td>
                    <td style={{ padding: '12px' }}>{u.email}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ 
                        padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '500',
                        background: u.role === 'Admin' ? '#fadbd8' : u.role === 'Doctor' ? '#d6eaf8' : u.role === 'Receptionist' ? '#e8daef' : '#d5f5e3',
                        color: u.role === 'Admin' ? '#c0392b' : u.role === 'Doctor' ? '#2980b9' : u.role === 'Receptionist' ? '#8e44ad' : '#27ae60'
                      }}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;

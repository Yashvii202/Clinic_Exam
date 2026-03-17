import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const DoctorPanel = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedApptId, setSelectedApptId] = useState(null);
  const [activeTab, setActiveTab] = useState('prescription');
  
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', duration: '' }]);
  const [notes, setNotes] = useState('');
  const [presMessage, setPresMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [diagnosis, setDiagnosis] = useState('');
  const [tests, setTests] = useState('');
  const [remarks, setRemarks] = useState('');
  const [repMessage, setRepMessage] = useState({ type: '', text: '' });

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/doctor/queue');
      setQueue(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch today\'s queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', duration: '' }]);
  };

  const handleMedChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setPresMessage({ type: '', text: '' });
    
    try {
      const filteredMedicines = medicines.filter(m => m.name.trim() !== '');
      await api.post(`/prescriptions/${selectedApptId}`, {
        notes,
        medicines: filteredMedicines
      });
      setPresMessage({ type: 'success', text: 'Prescription added successfully!' });
      setMedicines([{ name: '', dosage: '', duration: '' }]);
      setNotes('');
    } catch (err) {
      setPresMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add prescription' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setRepMessage({ type: '', text: '' });
    
    try {
      await api.post(`/reports/${selectedApptId}`, {
        diagnosis,
        tests,
        remarks
      });
      setRepMessage({ type: 'success', text: 'Report added successfully!' });
      setDiagnosis('');
      setTests('');
      setRemarks('');
    } catch (err) {
      setRepMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add report' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>Doctor Dashboard - Today's Queue</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            <h3 style={{ margin: 0 }}>Patients Waiting</h3>
            <button onClick={fetchQueue} style={{ padding: '5px 10px', background: '#ecf0f1', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Refresh</button>
          </div>

          {loading ? (
            <p>Loading queue...</p>
          ) : error ? (
            <p style={{ color: 'red' }}>{error}</p>
          ) : queue.length === 0 ? (
            <p style={{ color: '#777' }}>You have no patients currently queued for today.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {queue.map(entry => (
                <li 
                  key={entry.id} 
                  style={{ 
                    padding: '15px', 
                    borderBottom: '1px solid #eee', 
                    background: selectedApptId === entry.appointmentId ? '#f4f9fd' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onClick={() => setSelectedApptId(entry.appointmentId)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>Token {entry.tokenNumber}</strong> - {entry.patientName || 'Unknown'}
                    </div>
                    <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '12px', background: entry.status === 'waiting' ? '#f39c12' : '#3498db', color: 'white' }}>
                      {entry.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selectedApptId ? (
           <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
             <h3 style={{ marginTop: 0 }}>Patient File</h3>
             
             <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ccc' }}>
               <button 
                 onClick={() => { setActiveTab('prescription'); setPresMessage({text:''}); }}
                 style={{ padding: '10px', background: 'none', border: 'none', borderBottom: activeTab === 'prescription' ? '3px solid #3498db' : '3px solid transparent', cursor: 'pointer', fontWeight: activeTab === 'prescription' ? 'bold' : 'normal' }}
               >
                 Add Prescription
               </button>
               <button 
                 onClick={() => { setActiveTab('report'); setRepMessage({text:''}); }}
                 style={{ padding: '10px', background: 'none', border: 'none', borderBottom: activeTab === 'report' ? '3px solid #3498db' : '3px solid transparent', cursor: 'pointer', fontWeight: activeTab === 'report' ? 'bold' : 'normal' }}
               >
                 Add Report
               </button>
             </div>

             {activeTab === 'prescription' && (
               <form onSubmit={handleSubmitPrescription}>
                 {presMessage.text && <div style={{ color: presMessage.type === 'error' ? 'red' : 'green', marginBottom: '10px' }}>{presMessage.text}</div>}

                 <div style={{ marginBottom: '15px' }}>
                   <label style={{ display: 'block', fontWeight: 'bold' }}>Medicines prescribed:</label>
                   {medicines.map((m, idx) => (
                     <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px', marginTop: '5px' }}>
                       <input type="text" placeholder="Name (e.g. Aspirin)" value={m.name} onChange={e => handleMedChange(idx, 'name', e.target.value)} style={{ flex: 2, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
                       <input type="text" placeholder="Dosage (e.g. 50mg)" value={m.dosage} onChange={e => handleMedChange(idx, 'dosage', e.target.value)} style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
                       <input type="text" placeholder="Duration (e.g. 5 Days)" value={m.duration} onChange={e => handleMedChange(idx, 'duration', e.target.value)} style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
                     </div>
                   ))}
                   <button type="button" onClick={handleAddMedicine} style={{ fontSize: '12px', background: '#ecf0f1', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>+ Add Medicine</button>
                 </div>

                 <div style={{ marginBottom: '15px' }}>
                   <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>General Notes / Instructions:</label>
                   <textarea rows="3" value={notes} onChange={e => setNotes(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}></textarea>
                 </div>

                 <button type="submit" disabled={isSubmitting} style={{ padding: '10px 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                   {isSubmitting ? 'Saving...' : 'Save Prescription'}
                 </button>
               </form>
             )}

             {activeTab === 'report' && (
               <form onSubmit={handleSubmitReport}>
                 {repMessage.text && <div style={{ color: repMessage.type === 'error' ? 'red' : 'green', marginBottom: '10px' }}>{repMessage.text}</div>}
                 
                 <div style={{ marginBottom: '15px' }}>
                   <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Diagnosis:</label>
                   <input type="text" required value={diagnosis} onChange={e => setDiagnosis(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                 </div>

                 <div style={{ marginBottom: '15px' }}>
                   <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Recommended Tests:</label>
                   <input type="text" value={tests} onChange={e => setTests(e.target.value)} placeholder="e.g. Blood Test, X-Ray" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                 </div>

                 <div style={{ marginBottom: '15px' }}>
                   <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Remarks & History:</label>
                   <textarea rows="4" value={remarks} onChange={e => setRemarks(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}></textarea>
                 </div>

                 <button type="submit" disabled={isSubmitting} style={{ padding: '10px 20px', background: '#9b59b6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                   {isSubmitting ? 'Saving...' : 'Save Report'}
                 </button>
               </form>
             )}

           </div>
        ) : (
           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', borderRadius: '8px', border: '1px dashed #ccc', color: '#777' }}>
             <p>Select a patient from the queue to add files.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPanel;

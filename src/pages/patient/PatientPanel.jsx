import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PatientPanel = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingMsg, setBookingMsg] = useState({ type: '', text: '' });
  const [isBooking, setIsBooking] = useState(false);

  
  const [expandedApptId, setExpandedApptId] = useState(null);
  const [apptDetails, setApptDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/appointments/my');
      setAppointments(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setIsBooking(true);
    setBookingMsg({ type: '', text: '' });
    
    try {
      
      const [hours, minutes] = bookingTime.split(':').map(Number);
      let endMins = minutes + 15;
      let endHours = hours;
      if (endMins >= 60) {
         endMins -= 60;
         endHours += 1;
      }
      const endTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;

      await api.post('/appointments', { 
        appointmentDate: bookingDate,
        timeSlot: `${bookingTime}-${endTime}`
      });
      
      setBookingMsg({ type: 'success', text: 'Appointment booked successfully!' });
      setBookingDate('');
      setBookingTime('');
      fetchAppointments();
    } catch (err) {
      console.error("BOOK APPOINTMENT ERROR:", err.response?.data);
      let errorMsg = 'Failed to book appointment';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') errorMsg = err.response.data;
        else if (err.response.data.message) errorMsg = err.response.data.message;
        else if (err.response.data.error) errorMsg = err.response.data.error;
        else errorMsg = JSON.stringify(err.response.data);
      }
      setBookingMsg({ type: 'error', text: errorMsg });
    } finally {
      setIsBooking(false);
    }
  };

  const handleViewDetails = async (id) => {
    if (expandedApptId === id) {
      setExpandedApptId(null);
      return;
    }
    
    setExpandedApptId(id);
    setDetailsLoading(true);
    try {
      const response = await api.get(`/appointments/${id}`);
      setApptDetails(response.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load details');
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>Patient Dashboard</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 2fr)', gap: '30px' }}>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', height: 'fit-content' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Book Appointment</h3>
          
          {bookingMsg.text && (
            <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', background: bookingMsg.type === 'error' ? '#fdecea' : '#eafaf1', color: bookingMsg.type === 'error' ? '#e74c3c' : '#2ecc71' }}>
              {bookingMsg.text}
            </div>
          )}

          <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px' }}>Date</label>
              <input 
                type="date" 
                required 
                value={bookingDate} 
                onChange={(e) => setBookingDate(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px' }}>Time</label>
              <input 
                type="time" 
                required 
                value={bookingTime} 
                onChange={(e) => setBookingTime(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} 
              />
            </div>
            <button 
              type="submit" 
              disabled={isBooking}
              style={{ padding: '12px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {isBooking ? 'Booking...' : 'Book Now'}
            </button>
          </form>
        </div>

        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>My Appointments</h3>
          
          {loading ? (
            <div>Loading your appointments...</div>
          ) : error ? (
            <div style={{ color: 'red' }}>Error: {error}</div>
          ) : appointments.length === 0 ? (
            <p style={{ color: '#777' }}>You have no appointments on record.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {appointments.map(appt => (
                <div key={appt.id} style={{ border: '1px solid #eee', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ padding: '15px', background: '#f8f9fa', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>Date:</strong> {new Date(appt.appointmentDate || appt.date).toLocaleDateString()} at {appt.timeSlot ? appt.timeSlot.split('-')[0] : new Date(appt.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      <span style={{ marginLeft: '15px', padding: '3px 8px', borderRadius: '12px', fontSize: '12px', background: appt.status === 'queued' ? '#f39c12' : '#2ecc71', color: 'white' }}>
                        {appt.status}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleViewDetails(appt.id)}
                      style={{ padding: '5px 10px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      {expandedApptId === appt.id ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                  
                  {expandedApptId === appt.id && (
                    <div style={{ padding: '15px', borderTop: '1px solid #eee' }}>
                      {detailsLoading ? (
                        <p>Loading prescription and reports...</p>
                      ) : apptDetails ? (
                        <div>
                          <h4 style={{ margin: '0 0 10px 0', color: '#8e44ad' }}>Prescription</h4>
                          {apptDetails.prescription ? (
                            <div style={{ background: '#fcf3ff', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>
                              <p style={{ margin: '0 0 5px 0' }}><strong>Notes:</strong> {apptDetails.prescription.notes}</p>
                              {apptDetails.prescription.medicines?.length > 0 && (
                                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                  {apptDetails.prescription.medicines.map((m, i) => (
                                    <li key={i}>{m.name} - {m.dosage} ({m.duration})</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ) : <p style={{ color: '#777', fontSize: '13px' }}>No prescription issued yet.</p>}

                          <h4 style={{ margin: '0 0 10px 0', color: '#2980b9' }}>Report</h4>
                          {apptDetails.report ? (
                            <div style={{ background: '#f4f9fd', padding: '10px', borderRadius: '4px' }}>
                              <p style={{ margin: '0 0 5px 0' }}><strong>Diagnosis:</strong> {apptDetails.report.diagnosis}</p>
                              <p style={{ margin: '0 0 5px 0' }}><strong>Tests:</strong> {apptDetails.report.tests}</p>
                              <p style={{ margin: 0 }}><strong>Remarks:</strong> {apptDetails.report.remarks}</p>
                            </div>
                          ) : <p style={{ color: '#777', fontSize: '13px' }}>No report added yet.</p>}
                        </div>
                      ) : (
                        <p style={{ color: 'red' }}>Failed to load details.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientPanel;

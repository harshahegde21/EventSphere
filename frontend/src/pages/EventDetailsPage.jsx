import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle, Ticket } from 'lucide-react';
import { eventService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EventDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Registration Form State
  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registrationData, setRegistrationData] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await eventService.getEvent(id);
        setEvent(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch event details');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegistering(true);
    setRegisterError(null);
    setRegisterSuccess(false);

    try {
      const data = await eventService.registerForEvent(id, { studentName, email });
      setRegistrationData(data);
      setRegisterSuccess(true);
      setStudentName('');
      setEmail('');
      // Re-fetch event to update remaining spots
      const updatedEvent = await eventService.getEvent(id);
      setEvent(updatedEvent);
    } catch (err) {
      setRegisterError(err.response?.data?.message || 'Failed to register');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!event) return <div>Event not found</div>;

  return (
    <div>
      <Link to="/" className="btn btn-secondary mb-4">
        <ArrowLeft size={18} /> Back to Events
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          {event.imageUrl && (
            <div style={{ width: '100%', height: '350px', overflow: 'hidden' }}>
              <img 
                src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.imageUrl}`} 
                alt={event.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
          )}
          <div style={{ padding: '1.75rem' }}>
            <h1 className="page-title">{event.title}</h1>
            
            <div className="flex items-center gap-2 mt-4" style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              <Calendar size={20} />
              <span>{new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString()}</span>
            </div>
            
            <div className="flex items-center gap-2 mt-2" style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              <MapPin size={20} />
              <span>{event.venue}</span>
            </div>

            <div className="flex items-center gap-2 mt-2 mb-4" style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              <Users size={20} />
              <span>Capacity: {event.capacity}</span>
              <span className="badge" style={{
                backgroundColor: event.remainingSpots > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: event.remainingSpots > 0 ? 'var(--secondary)' : 'var(--danger)'
              }}>
                {event.remainingSpots > 0 ? `${event.remainingSpots} spots left` : 'Full'}
              </span>
            </div>

            {/* Progress Bar */}
            <div style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                <span>{event.registeredCount} registered</span>
                <span>{event.capacity} total</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min((event.registeredCount / event.capacity) * 100, 100)}%`,
                  backgroundColor: event.remainingSpots > 0 ? 'var(--secondary)' : 'var(--danger)',
                  borderRadius: '4px',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>About this Event</h3>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>{event.description}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1.5rem' }}>Register</h2>
          
          {!user ? (
            <div className="text-center">
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                You need to be signed in to register for events.
              </p>
              <Link to="/login" className="btn btn-primary">Sign In to Register</Link>
            </div>
          ) : (
            <>
              {registerSuccess && registrationData && (
                <div className="ticket-container" style={{ 
                  marginTop: '1rem',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  color: 'white',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {/* Ticket Decals */}
                  <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: '0.1' }}>
                    <Ticket size={120} />
                  </div>
                  
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <CheckCircle size={24} />
                      <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Registration Confirmed!</h3>
                    </div>
                    
                    <div style={{ borderTop: '1px dashed rgba(255,255,255,0.3)', margin: '1rem 0' }}></div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <div>
                        <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ticket Number</p>
                        <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>{registrationData.ticketNumber}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event</p>
                        <p style={{ margin: 0, fontSize: '1rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{event.title}</p>
                      </div>
                    </div>
                    
                    <div>
                      <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Attendee</p>
                      <p style={{ margin: 0, fontSize: '1rem' }}>{registrationData.studentName}</p>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                      <div>
                        <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>{new Date(event.date).toLocaleDateString()}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, opacity: 0.8, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Venue</p>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>{event.venue}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Half Circles for ticket effect */}
                  <div style={{ position: 'absolute', top: '50%', left: '-10px', transform: 'translateY(-50%)', width: '20px', height: '20px', backgroundColor: 'var(--card-bg)', borderRadius: '50%' }}></div>
                  <div style={{ position: 'absolute', top: '50%', right: '-10px', transform: 'translateY(-50%)', width: '20px', height: '20px', backgroundColor: 'var(--card-bg)', borderRadius: '50%' }}></div>
                </div>
              )}

              {registerError && (
                <div className="error-message">{registerError}</div>
              )}

              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  disabled={registering}
                >
                  {registering ? 'Registering...' : 'Secure My Spot'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;

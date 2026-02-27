import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import { eventService } from '../services/api';

const HomePage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await eventService.getEvents();
        setEvents(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch events');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div>
      <h1 className="page-title">Upcoming Events</h1>
      <p className="page-subtitle">Discover and register for the best activities on campus.</p>

      {events.length === 0 ? (
        <p>No events found. Check back later!</p>
      ) : (
        <div className="event-grid">
          {events.map((event) => (
            <div key={event._id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
              {event.imageUrl ? (
                <div style={{ width: '100%', height: '180px', overflow: 'hidden' }}>
                  <img 
                    src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.imageUrl}`} 
                    alt={event.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
              ) : (
                <div style={{ width: '100%', height: '180px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={48} style={{ color: 'var(--primary)', opacity: '0.5' }} />
                </div>
              )}
              
              <div style={{ padding: '1.75rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{event.title}</h3>
                
                <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--text-muted)' }}>
                  <Calendar size={18} />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--text-muted)' }}>
                  <MapPin size={18} />
                  <span>{event.venue}</span>
                </div>

                <div className="flex items-center gap-2 mb-4" style={{ color: 'var(--text-muted)' }}>
                  <Users size={18} />
                  <span>Capacity: {event.capacity}</span>
                  <span className="badge" style={{
                    backgroundColor: event.remainingSpots > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: event.remainingSpots > 0 ? 'var(--secondary)' : 'var(--danger)'
                  }}>
                    {event.remainingSpots > 0 ? `${event.remainingSpots} spots left` : 'Full'}
                  </span>
                </div>

                <Link to={`/events/${event._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;

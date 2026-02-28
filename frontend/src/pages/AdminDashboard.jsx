import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Users, Trash2 } from 'lucide-react';
import { eventService } from '../services/api';

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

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

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This will remove all registrations for this event.`)) {
      setDeletingId(id);
      try {
        await eventService.deleteEvent(id);
        setEvents(events.filter(event => event._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete event');
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage events and registrations.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/registrations" className="btn btn-secondary">
            <Users size={18} /> View All Tickets
          </Link>
          <Link to="/admin/events/new" className="btn btn-primary">
            <Plus size={18} /> Create Event
          </Link>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Event Title</th>
              <th>Date</th>
              <th>Capacity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center" style={{ padding: '2rem' }}>No events found. Create one to get started.</td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event._id} style={{ opacity: deletingId === event._id ? 0.5 : 1 }}>
                  <td style={{ fontWeight: '500' }}>{event.title}</td>
                  <td>{new Date(event.date).toLocaleDateString()}</td>
                  <td>{event.capacity}</td>
                  <td>
                    <div className="flex gap-2">
                      <Link to={`/admin/events/${event._id}/edit`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>
                        <Edit size={16} /> Edit
                      </Link>
                      <Link to={`/admin/events/${event._id}/registrations`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>
                        <Users size={16} /> View Registrations
                      </Link>
                      <button 
                        onClick={() => handleDelete(event._id, event.title)} 
                        className="btn btn-danger" 
                        style={{ padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        disabled={deletingId === event._id}
                      >
                        <Trash2 size={16} /> {deletingId === event._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;

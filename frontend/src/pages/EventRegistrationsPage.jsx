import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User } from 'lucide-react';
import { eventService } from '../services/api';

const EventRegistrationsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [eventData, registrationsData] = await Promise.all([
          eventService.getEvent(id),
          eventService.getRegistrations(id)
        ]);
        setEvent(eventData);
        setRegistrations(registrationsData);
      } catch (err) {
        setError('Failed to fetch registration details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div>
      <Link to="/admin" className="btn btn-secondary mb-4">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="page-title">Registrations</h1>
          <p className="page-subtitle">
            {event?.title} • {registrations.length} / {event?.capacity} registered
          </p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Email</th>
              <th>Ticket Number</th>
              <th>Registration Date</th>
            </tr>
          </thead>
          <tbody>
            {registrations.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center" style={{ padding: '2rem' }}>No registrations yet.</td>
              </tr>
            ) : (
              registrations.map((reg) => (
                <tr key={reg._id}>
                  <td>
                    <div className="flex items-center gap-2" style={{ fontWeight: '500' }}>
                      <User size={16} style={{ color: 'var(--text-muted)' }} />
                      {reg.studentName}
                    </div>
                  </td>
                  <td>{reg.email}</td>
                  <td><span className="badge">{reg.ticketNumber}</span></td>
                  <td>{new Date(reg.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventRegistrationsPage;

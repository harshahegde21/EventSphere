import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Calendar } from 'lucide-react';
import { eventService } from '../services/api';

const AllRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const data = await eventService.getAllRegistrations();
        setRegistrations(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch registrations');
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, []);

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div>
      <Link to="/admin" className="btn btn-secondary mb-4">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="page-title">All Tickets</h1>
          <p className="page-subtitle">Viewing all registrations across all events.</p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Email</th>
              <th>Event</th>
              <th>Ticket Number</th>
              <th>Registration Date</th>
            </tr>
          </thead>
          <tbody>
            {registrations.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center" style={{ padding: '2rem' }}>No registrations found.</td>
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
                  <td>
                    <div className="flex items-center gap-2">
                      <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                      {reg.eventId?.title || 'Unknown Event'}
                    </div>
                  </td>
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

export default AllRegistrationsPage;

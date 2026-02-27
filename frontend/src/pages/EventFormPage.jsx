import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventService } from '../services/api';

const EventFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    capacity: ''
  });

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (isEditing) {
      const fetchEvent = async () => {
        try {
          const data = await eventService.getEvent(id);
          // Format date for datetime-local input
          const formattedDate = new Date(data.date).toISOString().slice(0, 16);
          setFormData({
            title: data.title,
            description: data.description,
            date: formattedDate,
            venue: data.venue,
            capacity: data.capacity
          });
          if (data.imageUrl) {
            setImagePreview(data.imageUrl);
          }
        } catch (err) {
          setError('Failed to fetch event details');
        } finally {
          setLoading(false);
        }
      };
      fetchEvent();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('date', formData.date);
    data.append('venue', formData.venue);
    data.append('capacity', formData.capacity);
    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      if (isEditing) {
        await eventService.updateEvent(id, data);
      } else {
        await eventService.createEvent(data);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred while saving the event');
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loader"></div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Link to="/admin" className="btn btn-secondary mb-4">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="card">
        <h1 className="page-title" style={{ fontSize: '2rem' }}>
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h1>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input
              type="text"
              name="title"
              className="form-control"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Date and Time</label>
            <input
              type="datetime-local"
              name="date"
              className="form-control"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Venue</label>
            <input
              type="text"
              name="venue"
              className="form-control"
              value={formData.venue}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Capacity</label>
            <input
              type="number"
              name="capacity"
              className="form-control"
              min="1"
              value={formData.capacity}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Banner Image</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={handleFileChange}
            />
            {imagePreview && (
              <div className="mt-2" style={{ position: 'relative', width: '100%', height: '200px', borderRadius: '8px', overflow: 'hidden' }}>
                <img 
                  src={imagePreview.startsWith('data:') ? imagePreview : `${import.meta.env.VITE_API_BASE_URL || ''}${imagePreview}`} 
                  alt="Preview" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
            )}
            <p className="mt-1" style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              Recommended size: 1200x600 pixels.
            </p>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EventFormPage;

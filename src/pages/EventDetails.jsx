import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ref, get, remove } from 'firebase/database';
import { database } from '../config/firebase';

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const eventRef = ref(database, `events/${id}`);
        const snapshot = await get(eventRef);

        if (snapshot.exists()) {
          setEvent(snapshot.val());
        } else {
          setError('Event not found');
        }
      } catch (err) {
        console.error('Error fetching event:', err);
        setError('Failed to load event');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const eventRef = ref(database, `events/${id}`);
        await remove(eventRef);
        navigate('/');
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event');
      }
    }
  };

  const handleEdit = () => {
    navigate(`/edit-event/${id}`);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <p>Loading event...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>{error || 'Event not found'}</div>
        <button onClick={() => navigate('/')} style={styles.backButton}>
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>{event.title}</h1>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Description</h3>
          <p style={styles.text}>{event.description}</p>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Date</h3>
          <p style={styles.text}>{new Date(event.date).toLocaleDateString()}</p>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Location</h3>
          <p style={styles.text}>{event.location}</p>
        </div>

        {event.createdAt && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Created At</h3>
            <p style={styles.text}>
              {new Date(event.createdAt).toLocaleString()}
            </p>
          </div>
        )}

        {event.updatedAt && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Last Updated</h3>
            <p style={styles.text}>
              {new Date(event.updatedAt).toLocaleString()}
            </p>
          </div>
        )}

        <div style={styles.actions}>
          <button onClick={() => navigate('/')} style={styles.backButton}>
            Back to Events
          </button>
          <button onClick={handleEdit} style={styles.editButton}>
            Edit Event
          </button>
          <button onClick={handleDelete} style={styles.deleteButton}>
            Delete Event
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '0 1rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  title: {
    marginBottom: '1.5rem',
    color: '#333',
    borderBottom: '2px solid #007bff',
    paddingBottom: '0.5rem',
  },
  section: {
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    color: '#555',
    marginBottom: '0.5rem',
    fontSize: '1.1rem',
  },
  text: {
    color: '#666',
    fontSize: '1rem',
    lineHeight: '1.6',
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '0.75rem',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '2rem',
    flexWrap: 'wrap',
  },
  backButton: {
    backgroundColor: '#6c757d',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  editButton: {
    backgroundColor: '#ffc107',
    color: '#333',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
};

export default EventDetails;

import { useNavigate } from 'react-router-dom';
import { ref, remove } from 'firebase/database';
import { database } from '../config/firebase';
import { MdEdit, MdDelete, MdVisibility, MdCalendarToday, MdLocationOn } from 'react-icons/md';

const EventCard = ({ event, id }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const eventRef = ref(database, `events/${id}`);
        await remove(eventRef);
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event');
      }
    }
  };

  const handleEdit = () => {
    navigate(`/edit-event/${id}`);
  };

  const handleViewDetails = () => {
    navigate(`/event/${id}`);
  };

  const truncateDescription = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>{event.title}</h3>
      <p style={styles.description}>{truncateDescription(event.description)}</p>
      <div style={styles.info}>
        <p style={styles.infoItem}>
          <MdCalendarToday style={styles.icon} />
          <span>{new Date(event.date).toLocaleDateString()}</span>
        </p>
        <p style={styles.infoItem}>
          <MdLocationOn style={styles.icon} />
          <span>{event.location}</span>
        </p>
      </div>
      <div style={styles.actions}>
        <button onClick={handleViewDetails} style={styles.viewButton}>
          <MdVisibility style={styles.buttonIcon} />
          View Details
        </button>
        <button onClick={handleEdit} style={styles.editButton}>
          <MdEdit style={styles.buttonIcon} />
          Edit
        </button>
        <button onClick={handleDelete} style={styles.deleteButton}>
          <MdDelete style={styles.buttonIcon} />
          Delete
        </button>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '1rem',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  title: {
    margin: '0 0 0.5rem 0',
    color: '#333',
    fontSize: '1.25rem',
  },
  description: {
    color: '#666',
    marginBottom: '1rem',
    lineHeight: '1.5',
  },
  info: {
    marginBottom: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  infoItem: {
    margin: '0',
    color: '#555',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  icon: {
    fontSize: '1.1rem',
    color: '#007bff',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  viewButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s',
  },
  editButton: {
    backgroundColor: '#ffc107',
    color: '#333',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s',
  },
  buttonIcon: {
    fontSize: '1rem',
  },
};

export default EventCard;

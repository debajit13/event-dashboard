import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ref, get, update } from 'firebase/database';
import { database } from '../config/firebase';
import { generateEventDescription } from '../config/gemini';
import { MdAutoAwesome, MdAdd, MdClose } from 'react-icons/md';

const EditEvent = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
  });
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [generatedPreview, setGeneratedPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [error, setError] = useState('');
  const [showAIModal, setShowAIModal] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const eventRef = ref(database, `events/${id}`);
        const snapshot = await get(eventRef);

        if (snapshot.exists()) {
          const eventData = snapshot.val();
          setFormData({
            title: eventData.title || '',
            description: eventData.description || '',
            date: eventData.date || '',
            location: eventData.location || '',
          });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGenerateDescription = async () => {
    if (!formData.title) {
      setError('Please enter an event title first');
      return;
    }

    try {
      setError('');
      setGeneratingAI(true);

      const generatedDescription = await generateEventDescription({
        title: formData.title,
        date: formData.date,
        location: formData.location,
        additionalInfo: additionalInfo,
      });

      setGeneratedPreview(generatedDescription);
    } catch (err) {
      console.error('Error generating description:', err);
      setError(err.message || 'Failed to generate description. Please try again.');
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleInsertDescription = () => {
    setFormData((prev) => ({
      ...prev,
      description: generatedPreview,
    }));
    setShowAIModal(false);
    setAdditionalInfo('');
    setGeneratedPreview('');
  };

  const handleCloseModal = () => {
    setShowAIModal(false);
    setAdditionalInfo('');
    setGeneratedPreview('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.date || !formData.location) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setSaving(true);

      const eventRef = ref(database, `events/${id}`);
      await update(eventRef, {
        ...formData,
        updatedAt: new Date().toISOString(),
      });

      navigate('/');
    } catch (err) {
      console.error('Error updating event:', err);
      setError('Failed to update event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <p>Loading event...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Edit Event</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Event Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter event title"
            />
          </div>

          <div style={styles.formGroup}>
            <div style={styles.labelRow}>
              <label style={styles.label}>Description</label>
              <button
                type="button"
                onClick={() => setShowAIModal(true)}
                style={styles.aiButton}
              >
                <MdAutoAwesome style={{ marginRight: '0.25rem' }} />
                Generate with AI
              </button>
            </div>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={{ ...styles.input, ...styles.textarea }}
              placeholder="Enter event description or generate with AI"
              rows="4"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter event location"
            />
          </div>

          <div style={styles.buttonGroup}>
            <button type="submit" disabled={saving} style={styles.submitButton}>
              {saving ? 'Updating...' : 'Update Event'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* AI Modal */}
      {showAIModal && (
        <div style={styles.modalOverlay} onClick={handleCloseModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                <MdAutoAwesome style={{ marginRight: '0.5rem' }} />
                Generate Description with AI
              </h3>
              <button onClick={handleCloseModal} style={styles.closeButton}>
                <MdClose />
              </button>
            </div>

            {!generatedPreview ? (
              <>
                <p style={styles.modalText}>
                  Provide additional details about your event to help AI generate a better description.
                </p>
                <textarea
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  style={{ ...styles.input, ...styles.textarea, width: '100%' }}
                  placeholder="E.g., Target audience, event activities, what attendees will learn, special guests, etc."
                  rows="4"
                />
                <div style={styles.modalButtons}>
                  <button
                    onClick={handleGenerateDescription}
                    disabled={generatingAI}
                    style={styles.generateButton}
                  >
                    <MdAutoAwesome style={{ marginRight: '0.25rem' }} />
                    {generatingAI ? 'Generating...' : 'Generate Description'}
                  </button>
                  <button
                    onClick={handleCloseModal}
                    style={styles.modalCancelButton}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p style={styles.modalText}>
                  Here's your AI-generated description. Review it and click "Insert" to use it.
                </p>
                <div style={styles.previewBox}>
                  <p style={styles.previewText}>{generatedPreview}</p>
                </div>
                <div style={styles.modalButtons}>
                  <button
                    onClick={handleInsertDescription}
                    style={styles.insertButton}
                  >
                    <MdAdd style={{ marginRight: '0.25rem' }} />
                    Insert Description
                  </button>
                  <button
                    onClick={() => setGeneratedPreview('')}
                    style={styles.regenerateButton}
                  >
                    <MdAutoAwesome style={{ marginRight: '0.25rem' }} />
                    Regenerate
                  </button>
                  <button
                    onClick={handleCloseModal}
                    style={styles.modalCancelButton}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '600px',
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
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    boxSizing: 'border-box',
  },
  textarea: {
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#ffc107',
    color: '#333',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiButton: {
    backgroundColor: '#6f42c1',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    maxWidth: '600px',
    width: '90%',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    maxHeight: '80vh',
    overflowY: 'auto',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  modalTitle: {
    margin: 0,
    color: '#333',
    display: 'flex',
    alignItems: 'center',
    fontSize: '1.5rem',
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: '#666',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
  },
  modalText: {
    color: '#666',
    marginBottom: '1rem',
  },
  previewBox: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
    marginBottom: '1rem',
    maxHeight: '300px',
    overflowY: 'auto',
  },
  previewText: {
    margin: 0,
    lineHeight: '1.6',
    color: '#333',
    whiteSpace: 'pre-wrap',
  },
  modalButtons: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1.5rem',
    flexWrap: 'wrap',
  },
  generateButton: {
    flex: 1,
    backgroundColor: '#6f42c1',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insertButton: {
    flex: 1,
    backgroundColor: '#28a745',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regenerateButton: {
    flex: 1,
    backgroundColor: '#6f42c1',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
};

export default EditEvent;

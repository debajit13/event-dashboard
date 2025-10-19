import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MdEventNote, MdAdd, MdLogin, MdPersonAdd, MdLogout } from 'react-icons/md';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to='/' style={styles.logo}>
          Event Dashboard
        </Link>

        <div style={styles.menu}>
          {currentUser ? (
            <>
              <Link to='/' style={styles.link}>
                <MdEventNote style={{ marginRight: '0.25rem' }} />
                Events
              </Link>
              <Link to='/create-event' style={styles.link}>
                <MdAdd style={{ marginRight: '0.25rem' }} />
                Create Event
              </Link>
              <span style={styles.user}>{currentUser.email}</span>
              <button onClick={handleLogout} style={styles.button}>
                <MdLogout style={{ marginRight: '0.25rem' }} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to='/login' style={styles.link}>
                <MdLogin style={{ marginRight: '0.25rem' }} />
                Login
              </Link>
              <Link to='/signup' style={styles.link}>
                <MdPersonAdd style={{ marginRight: '0.25rem' }} />
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: 'rgb(0, 123, 255)',
    padding: '1rem 0',
    marginBottom: '2rem',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 1rem',
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  menu: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
  },
  user: {
    color: '#ddd',
    fontSize: '0.9rem',
  },
  button: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
  },
};

export default Navbar;

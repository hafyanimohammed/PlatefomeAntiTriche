import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExamByRoomCode } from '../api/examApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';

function StudentJoin() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [studentName, setStudentName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Auto-fill student name from authenticated user
    if (user?.fullName) {
      setStudentName(user.fullName);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!studentName.trim()) {
      toast.warning('Please enter your name');
      return;
    }

    if (!roomCode.trim()) {
      toast.warning('Please enter a room code');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const exam = await getExamByRoomCode(roomCode.toUpperCase());
      
      // Store student name in session storage for use in exam
      sessionStorage.setItem('studentName', studentName);
      toast.success('Exam found! Loading questions...');
      navigate(`/exam/${roomCode.toUpperCase()}`);
    } catch (err) {
      setError('Invalid room code or exam not found. Please check and try again.');
      toast.error('Invalid room code or exam not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-join">
      <div className="join-card">
        <h1>Join an Exam</h1>
        <p className="subtitle">Enter your name and the room code provided by your professor</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Name *</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
            {user?.fullName && (
              <small style={{ color: 'var(--gray-600)', fontSize: '0.85rem' }}>
                Pre-filled from your profile. You can edit it if needed.
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Room Code *</label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="e.g., A3F9K2"
              maxLength="6"
              style={{ textTransform: 'uppercase', fontSize: '1.5rem', letterSpacing: '0.5rem' }}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Validating...' : 'Join Exam'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default StudentJoin;

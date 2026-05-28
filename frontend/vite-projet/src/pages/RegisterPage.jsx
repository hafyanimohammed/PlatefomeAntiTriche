import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register, getGoogleOAuthStartUrl } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import './AuthPages.css';

function RegisterPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const toast = useToast();
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    password: '',
    role: 'STUDENT'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await register(formData);
      authLogin(response);
      toast.success('Registration successful! Please complete your profile.');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Create Account</h1>
        <p className="auth-subtitle">Join our E-Learning Platform</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Choose a username"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Create a password"
              minLength="6"
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="STUDENT">Student</option>
              <option value="PROFESSOR">Professor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-divider"><span>ou</span></div>
        <a className="btn btn-google btn-block" href={getGoogleOAuthStartUrl(formData.role)}>
          S’inscrire avec Google ({formData.role === 'PROFESSOR' ? 'Professeur' : 'Étudiant'})
        </a>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;

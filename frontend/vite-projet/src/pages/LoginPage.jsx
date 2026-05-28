import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { login, getGoogleOAuthStartUrl } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import './AuthPages.css';

function LoginPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const toast = useToast();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const err = searchParams.get('error');
    if (!err) return;
    const messages = {
      oauth_email: 'Google n’a pas renvoyé votre e-mail. Vérifiez les scopes du projet OAuth.',
      oauth_sub: 'Identifiant Google manquant.',
      oauth_principal: 'Erreur de session OAuth.',
      oauth_failed: 'Impossible de finaliser la connexion Google.',
    };
    toast.error(messages[err] || 'Erreur de connexion Google.');
    navigate('/login', { replace: true });
  }, [searchParams, navigate, toast]);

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
      const response = await login(formData);
      authLogin(response);
      toast.success('Login successful!');

      if (response.profileCompleted) {
        if (response.role === 'PROFESSOR') {
          navigate('/professor/home');
        } else {
          navigate('/student/home');
        }
      } else {
        navigate('/profile');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Welcome Back</h1>
        <p className="auth-subtitle">Login to your account</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username"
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
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-divider"><span>ou</span></div>
        <a className="btn btn-google btn-block" href={getGoogleOAuthStartUrl('STUDENT')}>
          Continuer avec Google
        </a>
        <p className="auth-hint-google">
          Nouveau compte professeur avec Google ? Utilisez l’inscription et choisissez « Professor », puis Google.
        </p>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;

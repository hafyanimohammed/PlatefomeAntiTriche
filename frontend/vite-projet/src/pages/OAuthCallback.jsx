import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastProvider';
import './AuthPages.css';

/**
 * Reads JWT and user fields from URL hash after Google OAuth redirect
 * (#token=...&userId=...&username=...&role=...&profileCompleted=...).
 */
function OAuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const raw = window.location.hash?.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
    const params = new URLSearchParams(raw || '');
    const token = params.get('token');
    const username = params.get('username');
    const role = params.get('role');
    const userId = params.get('userId');
    const profileCompleted = params.get('profileCompleted') === 'true';

    window.history.replaceState(null, '', window.location.pathname);

    if (!token || !username || !role || !userId) {
      toast.error('Connexion Google incomplète. Réessayez.');
      navigate('/login');
      return;
    }

    login({
      token,
      username,
      role,
      userId: Number(userId),
      profileCompleted
    });
    toast.success('Connexion réussie !');

    if (profileCompleted) {
      navigate(role === 'PROFESSOR' ? '/professor/home' : '/student/home');
    } else {
      navigate('/profile');
    }
  }, [login, navigate, toast]);

  return (
    <div className="auth-page">
      <div className="auth-container">
        <p className="auth-subtitle">Finalisation de la connexion Google…</p>
      </div>
    </div>
  );
}

export default OAuthCallback;

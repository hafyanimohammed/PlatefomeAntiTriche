import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { ToastProvider } from './components/ToastProvider';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import ProfessorHome from './pages/ProfessorHome';
import ProfessorDashboard from './pages/ProfessorDashboard';
import ExamCreator from './pages/ExamCreator';
import StudentHome from './pages/StudentHome';
import StudentJoin from './pages/StudentJoin';
import ExamTaker from './pages/ExamTaker';
import ResultsPage from './pages/ResultsPage';
import OAuthCallback from './pages/OAuthCallback';
import FloatingChatBot from './components/FloatingChatBot';
import { FaGraduationCap } from 'react-icons/fa';
import './App.css';

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FaGraduationCap size={28} color="var(--primary-color)" />
          <h2>E-Learning Platform</h2>
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/about" className="nav-link">About</Link>
        {isAuthenticated ? (
          <>
            {user?.role === 'PROFESSOR' && (
              <Link to="/professor/home" className="nav-link">Accueil</Link>
            )}
            {user?.role === 'STUDENT' && (
              <Link to="/student/home" className="nav-link">Accueil</Link>
            )}
            <Link to="/profile" className="nav-link">Profile</Link>
            <span className="user-greeting" style={{ 
              marginLeft: '1rem', 
              marginRight: '0.5rem',
              color: 'var(--gray-700)',
              fontWeight: '500'
            }}>
              Hi, {user?.fullName || user?.username}!
            </span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ marginLeft: '0.5rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function AppContent() {
  const { user } = useAuth();
  
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/oauth/callback" element={<OAuthCallback />} />
          
          {/* Protected Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
          
          <Route path="/professor/home" element={
            <ProtectedRoute requiredRole="PROFESSOR">
              <ProfessorHome />
            </ProtectedRoute>
          } />
          <Route path="/professor/dashboard" element={
            <ProtectedRoute requiredRole="PROFESSOR">
              <ProfessorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/professor/create" element={
            <ProtectedRoute requiredRole="PROFESSOR">
              <ExamCreator />
            </ProtectedRoute>
          } />
          <Route path="/professor/edit/:examId" element={
            <ProtectedRoute requiredRole="PROFESSOR">
              <ExamCreator />
            </ProtectedRoute>
          } />
          
          <Route path="/student/home" element={
            <ProtectedRoute requiredRole="STUDENT">
              <StudentHome />
            </ProtectedRoute>
          } />
          <Route path="/student/join" element={
            <ProtectedRoute requiredRole="STUDENT">
              <StudentJoin />
            </ProtectedRoute>
          } />
          <Route path="/exam/:roomCode" element={
            <ProtectedRoute requiredRole="STUDENT">
              <ExamTaker />
            </ProtectedRoute>
          } />
          
          {/* Results page is public so students can see their results after submission */}
          <Route path="/results/:submissionId" element={<ResultsPage />} />
        </Routes>
        {user?.role === 'PROFESSOR' && <FloatingChatBot />}
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

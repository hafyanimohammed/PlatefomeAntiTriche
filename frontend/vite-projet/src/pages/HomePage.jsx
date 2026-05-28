import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaGraduationCap, FaChalkboardTeacher } from 'react-icons/fa';
import { MdOutlineSecurity } from 'react-icons/md';
import ScrollReveal from '../components/ScrollReveal';
import './HomePage.css';

function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Si déjà connecté, rediriger selon le rôle — dans useEffect pour éviter le setState pendant le rendu
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'PROFESSOR') {
        navigate('/professor/home');
      } else {
        navigate('/student/home');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleRoleSelection = (role) => {
    // On passe le rôle dans l'URL pour que la page de login sache quoi afficher
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="home-page modern-landing">
      <div className="landing-container">
        
        <ScrollReveal animation="fade-up">
          <div className="landing-header">
            <div className="logo-container">
              <MdOutlineSecurity className="brand-icon" size={48} color="var(--primary-color)" />
              <h1 className="brand-title">E-Eval Platform</h1>
            </div>
            <p className="landing-subtitle">L'évaluation intelligente et sécurisée.</p>
          </div>
        </ScrollReveal>

        <div className="role-selection-container">
          <ScrollReveal animation="fade-up" delay={200}>
            <h2 className="selection-title">Choisissez votre espace</h2>
          </ScrollReveal>
          
          <div className="cards-wrapper">
            {/* Carte Étudiant */}
            <ScrollReveal animation="fade-left" delay={400} className="role-card student-card">
              <div onClick={() => handleRoleSelection('STUDENT')}>
                <div className="card-icon-wrapper">
                  <FaGraduationCap className="card-icon" />
                </div>
                <h3>Je suis Étudiant</h3>
                <p>Rejoindre un examen, passer un QCM et consulter vos résultats.</p>
                <div className="card-action">Espace Étudiant &rarr;</div>
              </div>
            </ScrollReveal>

            {/* Carte Professeur */}
            <ScrollReveal animation="fade-right" delay={600} className="role-card professor-card">
              <div onClick={() => handleRoleSelection('PROFESSOR')}>
                <div className="card-icon-wrapper">
                  <FaChalkboardTeacher className="card-icon" />
                </div>
                <h3>Je suis Professeur</h3>
                <p>Créer des QCM avec l'IA, gérer vos classes et surveiller les examens.</p>
                <div className="card-action">Espace Professeur &rarr;</div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        <ScrollReveal animation="fade-up" delay={800}>
          <div className="landing-footer">
            <p>
              Vous n'avez pas de compte ? <Link to="/register">S'inscrire</Link>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}

export default HomePage;

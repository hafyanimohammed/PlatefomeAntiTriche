import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaPlay, FaHistory, FaUserGraduate } from 'react-icons/fa';
import './StudentHome.css';

function StudentHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="student-home modern-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h2><FaUserGraduate className="header-icon"/> Espace Étudiant</h2>
          <p className="welcome-message">
            Bienvenue, <span className="highlight-name">{user?.fullName || user?.username}</span> !
          </p>
          <p className="dashboard-subtitle">Prêt à évaluer vos connaissances ?</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <div 
          className="action-card primary-action"
          onClick={() => navigate('/student/join')}
        >
          <div className="action-icon-wrapper">
            <FaPlay className="action-icon" />
          </div>
          <div className="action-content">
            <h3>Rejoindre un Examen</h3>
            <p>Entrez le code fourni par votre professeur pour commencer.</p>
          </div>
        </div>

        {/* Espace pour des fonctionnalités futures (Résultats) */}
        <div 
          className="action-card secondary-action"
          onClick={() => alert("Fonctionnalité 'Mes Résultats' à venir !")}
        >
          <div className="action-icon-wrapper">
            <FaHistory className="action-icon" />
          </div>
          <div className="action-content">
            <h3>Historique & Résultats</h3>
            <p>Consultez vos notes et les corrections de vos précédents examens.</p>
          </div>
        </div>
      </div>

      <div className="dashboard-info-section">
        <h3>Conseils avant l'examen :</h3>
        <ul className="tips-list">
          <li>Vérifiez votre connexion internet avant de démarrer.</li>
          <li>Ne quittez pas le mode plein écran pendant l'épreuve.</li>
          <li>Lisez attentivement chaque question avant de valider (pas de retour en arrière possible).</li>
        </ul>
      </div>
    </div>
  );
}

export default StudentHome;

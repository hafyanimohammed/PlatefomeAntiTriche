import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaPlusCircle, FaChalkboardTeacher, FaClipboardList } from 'react-icons/fa';
import './ProfessorHome.css';

function ProfessorHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="professor-home modern-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h2><FaChalkboardTeacher className="header-icon"/> Espace Professeur</h2>
          <p className="welcome-message">
            Bienvenue, Professeur <span className="highlight-name">{user?.fullName || user?.username}</span> !
          </p>
          <p className="dashboard-subtitle">Gérez vos évaluations et suivez la progression de vos classes.</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <div 
          className="action-card primary-action"
          onClick={() => navigate('/professor/create')}
        >
          <div className="action-icon-wrapper">
            <FaPlusCircle className="action-icon" />
          </div>
          <div className="action-content">
            <h3>Créer un Examen</h3>
            <p>Générez un nouveau QCM avec l'assistance de l'IA ou manuellement.</p>
          </div>
        </div>

        <div 
          className="action-card secondary-action"
          onClick={() => navigate('/professor/dashboard')}
        >
          <div className="action-icon-wrapper">
            <FaClipboardList className="action-icon" />
          </div>
          <div className="action-content">
            <h3>Mes Examens (Dashboard)</h3>
            <p>Consultez vos examens publiés, analysez les résultats et générez les rapports anti-triche.</p>
          </div>
        </div>
      </div>

      <div className="dashboard-info-section">
        <h3>Bonnes Pratiques :</h3>
        <ul className="tips-list">
          <li>Activez le mode plein écran et la sécurité anti-triche lors de la création d'un examen important.</li>
          <li>Partagez le code de la salle (Room Code) uniquement au moment de l'évaluation.</li>
          <li>Générez le rapport PDF à la fin de l'examen pour conserver une trace des infractions.</li>
        </ul>
      </div>
    </div>
  );
}

export default ProfessorHome;

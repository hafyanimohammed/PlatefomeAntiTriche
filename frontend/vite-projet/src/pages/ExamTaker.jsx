import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExamByRoomCode, submitExam, recordInfraction } from '../api/examApi';
import { useToast } from '../components/ToastProvider';
import QuestionCard from '../components/QuestionCard';
import Modal from '../components/Modal';
import { FaClock, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function ExamTaker() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitModal, setSubmitModal] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [consentGiven, setConsentGiven] = useState(false);
  
  // Pagination & Timer states
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    fetchExam();
  }, [roomCode]);

  // Anti-Cheat Proctoring Hook Logic
  useEffect(() => {
    if (!consentGiven || submissionResult || !exam) return;

    const studentName = sessionStorage.getItem('studentName');
    
    const handleInfraction = async (type) => {
      try {
        await recordInfraction({ roomCode, studentName, infractionType: type });
      } catch (err) {
        console.error('Failed to record infraction', err);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) handleInfraction('TAB_SWITCH');
    };

    const handleWindowBlur = () => handleInfraction('LOST_FOCUS');

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v')) {
        e.preventDefault();
        handleInfraction('COPY_PASTE_ATTEMPT');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [consentGiven, submissionResult, exam, roomCode]);

  // Timer logic
  useEffect(() => {
    if (!consentGiven || submissionResult || !exam || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [consentGiven, submissionResult, exam, timeLeft]);

  // Init timer when consent is given or question changes
  useEffect(() => {
    if (consentGiven && exam) {
      if (exam.timerType === 'GLOBAL') {
        // Initialize once for global
        if (timeLeft === 0 && !submissionResult) setTimeLeft(exam.duration || 3600);
      } else if (exam.timerType === 'PER_QUESTION') {
        // Reset for each question
        setTimeLeft(exam.duration || 60);
      }
    }
  }, [consentGiven, currentQuestionIndex, exam]);

  const handleTimeUp = useCallback(() => {
    if (!exam) return;
    if (exam.timerType === 'GLOBAL') {
      toast.warning("Temps écoulé ! Soumission automatique.");
      confirmSubmit();
    } else if (exam.timerType === 'PER_QUESTION') {
      toast.warning("Temps écoulé pour cette question !");
      if (currentQuestionIndex < exam.questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        confirmSubmit();
      }
    }
  }, [exam, currentQuestionIndex]);

  const fetchExam = async () => {
    try {
      setLoading(true);
      const data = await getExamByRoomCode(roomCode);
      // Sort questions by orderIndex
      data.questions.sort((a, b) => a.orderIndex - b.orderIndex);
      setExam(data);
      setError(null);
    } catch (err) {
      setError('Failed to load exam. The room code may be invalid.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, optionId) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < exam.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    const totalQuestions = exam.questions.length;
    const answeredQuestions = Object.keys(answers).length;

    const message = answeredQuestions < totalQuestions
      ? `Vous avez répondu à ${answeredQuestions} sur ${totalQuestions} questions. Soumettre quand même ?`
      : 'Êtes-vous sûr de vouloir soumettre votre examen ?';

    setSubmitModal(true);
    window.submitMessage = message;
  };

  const confirmSubmit = async () => {
    setSubmitModal(false);
    if (!exam) return;
    
    try {
      setSubmitting(true);
      const studentName = sessionStorage.getItem('studentName');
      
      if (!studentName) {
        toast.error('Student name not found. Please go back and join the exam again.');
        navigate('/student/join');
        return;
      }

      const totalQuestions = exam.questions.length;
      const submissionData = {
        studentName,
        roomCode,
        answers: exam.questions.map(q => ({
          questionId: q.id,
          selectedOptionId: answers[q.id] || null
        }))
      };

      const submission = await submitExam(submissionData);
      
      // Store the result
      const score = submission.score;
      const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
      
      setSubmissionResult({
        score,
        totalQuestions,
        percentage,
        studentName,
        submittedAt: new Date().toISOString()
      });
      
      toast.success('Examen soumis avec succès !');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Unknown error';
      toast.error('Échec de la soumission: ' + errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionResult) {
    const { studentName } = submissionResult;
    return (
      <div className="results-page">
        <div className="results-container">
          <div className="success-banner">
            <div className="success-icon"><FaCheckCircle /></div>
            <h1>Examen Envoyé !</h1>
            <p className="success-subtitle">Merci, {studentName} !</p>
          </div>
          <div className="results-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/student/join')}>
              Passer un autre examen
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => navigate('/')}>
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <div className="loading">Chargement de l'examen...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!exam) return <div className="error-message">Examen introuvable</div>;

  if (!consentGiven) {
    return (
      <div className="exam-taker consent-screen">
        <div className="exam-header">
          <h1>{exam.title}</h1>
          <p className="exam-description">Avant de commencer, veuillez lire attentivement :</p>
        </div>
        
        {exam.scoringSystem === 'CANADIAN' && (
          <div style={{ background: '#f8d7da', color: '#721c24', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaExclamationTriangle size={24} />
            <div>
              <strong>Attention : Système Canadien Actif !</strong><br/>
              Chaque mauvaise réponse entraîne une pénalité de -{exam.penaltyFactor || 1} point(s). Ne répondez pas si vous n'êtes pas sûr.
            </div>
          </div>
        )}

        <div className="consent-content" style={{ padding: '2rem', backgroundColor: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2rem' }}>
          <h2 style={{ color: 'var(--destructive)', marginBottom: '1rem' }}>Surveillance d'Examen Active</h2>
          <p style={{ marginBottom: '1rem', lineHeight: '1.6' }}>
            Afin de garantir l'intégrité de cet examen, un système de surveillance est activé. En commençant cet examen, vous acceptez que :
          </p>
          <ul style={{ paddingLeft: '1.5rem', marginBottom: '2rem', lineHeight: '1.8' }}>
            <li>Les <strong>changements d'onglets</strong> et les sorties de la fenêtre seront enregistrés.</li>
            <li>La <strong>perte de focus</strong> (cliquer en dehors) sera détectée.</li>
            <li>L'utilisation de <strong>copier-coller</strong> (Ctrl+C/V) est interdite.</li>
          </ul>
        </div>
        <div className="submit-section" style={{ display: 'flex', justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={() => setConsentGiven(true)}>
            J'accepte et je commence l'examen
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = exam.questions[currentQuestionIndex];

  return (
    <div className="exam-taker">
      <div className="exam-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>{exam.title}</h1>
          <span className="badge">Code: {exam.roomCode}</span>
        </div>
        
        <div className={`timer-badge ${timeLeft < 60 ? 'timer-danger' : ''}`} style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: 'bold',
          padding: '0.5rem 1rem', background: timeLeft < 60 ? '#fee2e2' : 'var(--primary-light)', 
          color: timeLeft < 60 ? '#dc2626' : 'var(--primary)', borderRadius: '8px'
        }}>
          <FaClock /> {formatTime(timeLeft)}
        </div>
      </div>

      {/* Stepper / Pagination Grid */}
      <div className="question-stepper" style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {exam.questions.map((q, idx) => (
          <button 
            key={q.id}
            onClick={() => exam.timerType !== 'PER_QUESTION' && setCurrentQuestionIndex(idx)}
            disabled={exam.timerType === 'PER_QUESTION' && idx !== currentQuestionIndex}
            style={{
              width: '35px', height: '35px', borderRadius: '4px', border: 'none', cursor: exam.timerType === 'PER_QUESTION' ? 'not-allowed' : 'pointer',
              background: currentQuestionIndex === idx ? 'var(--primary)' : (answers[q.id] !== undefined ? '#10b981' : '#e5e7eb'),
              color: currentQuestionIndex === idx || answers[q.id] !== undefined ? 'white' : 'var(--foreground)'
            }}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <div className="questions-container" style={{ minHeight: '400px' }}>
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          selectedAnswer={answers[currentQuestion.id]}
          onAnswerSelect={handleAnswerSelect}
        />
      </div>

      <div className="exam-navigation" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
        <button 
          className="btn btn-outline" 
          onClick={handlePrev} 
          disabled={currentQuestionIndex === 0 || exam.timerType === 'PER_QUESTION'}
        >
          &larr; Précédent
        </button>

        {currentQuestionIndex < exam.questions.length - 1 ? (
          <button className="btn btn-primary" onClick={handleNext}>
            Suivant &rarr;
          </button>
        ) : (
          <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Envoi...' : 'Soumettre Examen'}
          </button>
        )}
      </div>

      <Modal
        isOpen={submitModal}
        onClose={() => setSubmitModal(false)}
        onConfirm={confirmSubmit}
        title="Soumettre l'Examen"
        message={window.submitMessage || 'Êtes-vous sûr de vouloir soumettre ?'}
        confirmText="Soumettre"
        cancelText="Annuler"
        type="primary"
      />
    </div>
  );
}

export default ExamTaker;

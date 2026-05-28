import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createExam, updateExam, getExamById, validateExamWithAI } from '../api/examApi';
import { useToast } from '../components/ToastProvider';
import { FaCheckDouble, FaPlus, FaClock, FaLayerGroup, FaAward } from 'react-icons/fa';
import PremiumTimePicker from '../components/PremiumTimePicker';
import PremiumOptionSelector from '../components/PremiumOptionSelector';
import ScrollReveal from '../components/ScrollReveal';
const secondsToTimeObject = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return { h, m, s };
};

function ExamCreator() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const isEditMode = Boolean(examId);
  const toast = useToast();
  
  // Basic info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Settings
  const [timerType, setTimerType] = useState('GLOBAL');
  const [isTimerTypeSelectorOpen, setIsTimerTypeSelectorOpen] = useState(false);
  
  const [duration, setDuration] = useState(60); 
  const [timeObject, setTimeObject] = useState({ h: 0, m: 1, s: 0 }); 
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  
  const [scoringSystem, setScoringSystem] = useState('STANDARD');
  const [isScoringSelectorOpen, setIsScoringSelectorOpen] = useState(false);
  
  const [penaltyFactor, setPenaltyFactor] = useState(0.25);
  
  // Options Definitions
  const timerTypeOptions = [
    { value: 'GLOBAL', label: 'Timer Global', description: 'Le temps s\'écoule pour l\'ensemble de l\'examen.' },
    { value: 'PER_QUESTION', label: 'Timer par Question', description: 'Chaque question possède son propre compte à rebours.' }
  ];

  const scoringSystemOptions = [
    { value: 'STANDARD', label: 'Système Standard', description: 'Réponse juste = 1 point, Faux/Vide = 0 point.' },
    { value: 'CANADIAN', label: 'Système Canadien', description: 'Réponse juste = 1 point, Faux = Pénalité négative.' }
  ];

  // Questions
  const [questions, setQuestions] = useState([
    {
      text: '',
      image: null,
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
      ]
    }
  ]);
  
  // States
  const [loading, setLoading] = useState(false);
  const [loadingExam, setLoadingExam] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const fileInputRefs = useRef({});

  useEffect(() => {
    if (!isEditMode) return;

    const loadExam = async () => {
      try {
        setLoadingExam(true);
        const exam = await getExamById(examId);

        if (exam.published) {
          toast.error('Cet examen est déjà publié et ne peut plus être modifié.');
          navigate('/professor/dashboard');
          return;
        }

        setTitle(exam.title || '');
        setDescription(exam.description || '');
        setTimerType(exam.timerType || 'GLOBAL');
        setDuration(exam.duration ?? 60);
        setTimeObject(secondsToTimeObject(exam.duration ?? 60));
        setScoringSystem(exam.scoringSystem || 'STANDARD');
        setPenaltyFactor(exam.penaltyFactor ?? 0.25);

        if (exam.questions?.length) {
          const sorted = [...exam.questions].sort(
            (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
          );
          setQuestions(
            sorted.map((q) => ({
              text: q.text,
              image: q.image || null,
              options: q.options.map((o) => ({
                text: o.text,
                isCorrect: o.isCorrect ?? o.correct ?? false,
              })),
            }))
          );
        }
      } catch (err) {
        toast.error('Impossible de charger l\'examen');
        navigate('/professor/dashboard');
      } finally {
        setLoadingExam(false);
      }
    };

    loadExam();
  }, [examId, isEditMode, navigate, toast]);

  const formatTimeDisplay = (obj) => {
    return `${String(obj.h).padStart(2, '0')}:${String(obj.m).padStart(2, '0')}:${String(obj.s).padStart(2, '0')}`;
  };

  const handleTimeConfirm = (newTime) => {
    setTimeObject(newTime);
    const totalSeconds = (newTime.h * 3600) + (newTime.m * 60) + newTime.s;
    setDuration(totalSeconds);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: '', image: null, options: [{ text: '', isCorrect: false }, { text: '', isCorrect: false }] }
    ]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index, text) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index].text = text;
    setQuestions(updatedQuestions);
  };

  const triggerImageUpload = (index) => {
    fileInputRefs.current[index]?.click();
  };

  const handleImageUpload = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const updatedQuestions = [...questions];
        updatedQuestions[index].image = reader.result;
        setQuestions(updatedQuestions);
        if (fileInputRefs.current[index]) {
          fileInputRefs.current[index].value = '';
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index].image = null;
    setQuestions(updatedQuestions);
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index].value = '';
    }
  };

  const addOption = (questionIndex) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options.push({ text: '', isCorrect: false });
    setQuestions(updatedQuestions);
  };

  const removeOption = (questionIndex, optionIndex) => {
    const updatedQuestions = [...questions];
    if (updatedQuestions[questionIndex].options.length > 2) {
      updatedQuestions[questionIndex].options = updatedQuestions[questionIndex].options.filter(
        (_, i) => i !== optionIndex
      );
      setQuestions(updatedQuestions);
    }
  };

  const updateOption = (questionIndex, optionIndex, text) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options[optionIndex].text = text;
    setQuestions(updatedQuestions);
  };

  const setCorrectOption = (questionIndex, optionIndex) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options.forEach((opt, i) => {
      opt.isCorrect = i === optionIndex;
    });
    setQuestions(updatedQuestions);
  };

  const handleValidateExam = async () => {
    setAiLoading(true);
    try {
      const data = await validateExamWithAI({ title, questions });
      setValidationResult(data);
      if (data.isValid) {
        toast.success("Le QCM semble cohérent !");
      }
    } catch (err) {
      toast.error("Erreur de validation : " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) { toast.warning('Veuillez entrer un titre'); return; }
    if (duration <= 0) { toast.warning('La durée doit être supérieure à 0'); return; }
    if (questions.some(q => !q.text.trim())) { toast.warning('Toutes les questions doivent avoir un texte'); return; }
    if (questions.some(q => q.options.some(o => !o.text.trim()))) { toast.warning('Toutes les options doivent avoir un texte'); return; }
    if (questions.some(q => !q.options.some(o => o.isCorrect))) { toast.warning('Chaque question doit avoir une bonne réponse'); return; }

    setLoading(true);

    try {
      const examData = {
        title,
        description,
        timerType,
        duration: duration,
        scoringSystem,
        penaltyFactor: scoringSystem === 'CANADIAN' ? parseFloat(penaltyFactor) : 0,
        questions: questions.map((q, index) => ({
          text: q.text,
          image: q.image,
          orderIndex: index,
          options: q.options
        }))
      };

      if (isEditMode) {
        await updateExam(examId, examData);
        toast.success('Examen mis à jour !');
      } else {
        await createExam(examData);
        toast.success('Examen créé avec succès !');
      }
      setTimeout(() => navigate('/professor/dashboard'), 1000);
    } catch (err) {
      const action = isEditMode ? 'la mise à jour' : 'la création';
      toast.error(`Erreur lors de ${action} : ` + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (loadingExam) {
    return <div className="loading">Chargement de l&apos;examen...</div>;
  }

  return (
    <div className="exam-creator">
      <ScrollReveal animation="reveal-fade-in">
        <h1>{isEditMode ? 'Modifier l\'Examen (Brouillon)' : 'Créer un Nouvel Examen'}</h1>
      </ScrollReveal>
      
      <form onSubmit={handleSubmit}>
        <ScrollReveal delay={100}>
          <div className="form-section">
            <h2>Informations Générales</h2>
            <div className="form-group">
              <label>Titre de l'examen *</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="2" />
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="form-section settings-section">
            <h2>Paramètres Avancés</h2>
            <div className="settings-grid">
              <div className="form-group">
                <label>Gestion du temps</label>
                <div className="premium-time-display" onClick={() => setIsTimerTypeSelectorOpen(true)}>
                  <FaLayerGroup className="clock-icon" />
                  <span>{timerTypeOptions.find(o => o.value === timerType)?.label}</span>
                </div>
              </div>
              
              <div className="form-group">
                <label>Durée ({timerType === 'GLOBAL' ? 'Totale' : 'Par Question'})</label>
                <div className="premium-time-display" onClick={() => setIsTimePickerOpen(true)}>
                  <FaClock className="clock-icon" />
                  <span>{formatTimeDisplay(timeObject)}</span>
                </div>
              </div>

              <div className="form-group">
                <label>Système de Notation</label>
                <div className="premium-time-display" onClick={() => setIsScoringSelectorOpen(true)}>
                  <FaAward className="clock-icon" />
                  <span>{scoringSystemOptions.find(o => o.value === scoringSystem)?.label}</span>
                </div>
              </div>

              {scoringSystem === 'CANADIAN' && (
                <div className="form-group">
                  <label>Facteur de Pénalité (ex: 0.25, 0.5, 1.0)</label>
                  <input type="number" step="0.05" min="0" value={penaltyFactor} onChange={(e) => setPenaltyFactor(e.target.value)} required />
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        <h2>Questions</h2>
        {questions.map((question, qIndex) => (
          <ScrollReveal key={`q-reveal-${qIndex}`} animation="reveal-fade-up" delay={qIndex * 50}>
            <div key={`q-${qIndex}`} className="question-form card animate-in-question" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
              <div className="question-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3>Question {qIndex + 1}</h3>
                {questions.length > 1 && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeQuestion(qIndex)}>Supprimer</button>
                )}
              </div>

              <div className="form-group">
                <input type="text" value={question.text} onChange={(e) => updateQuestion(qIndex, e.target.value)} placeholder="Texte de la question" required />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Image attachée (optionnelle)</label>
                <input
                  type="file"
                  accept="image/*"
                  ref={(el) => { fileInputRefs.current[qIndex] = el; }}
                  onChange={(e) => handleImageUpload(qIndex, e)}
                  style={{ display: 'none' }}
                />
                {!question.image ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => triggerImageUpload(qIndex)}
                    style={{ marginTop: '0.5rem' }}
                  >
                    Ajouter une image
                  </button>
                ) : (
                  <div style={{ marginTop: '0.5rem' }}>
                    <div
                      style={{ position: 'relative', display: 'inline-block' }}
                      title="Cliquer pour changer l'image"
                    >
                      <img
                        src={question.image}
                        alt="Question attachée"
                        onClick={() => triggerImageUpload(qIndex)}
                        style={{
                          maxHeight: '150px',
                          borderRadius: '4px',
                          border: '1px solid var(--border)',
                          cursor: 'pointer',
                          display: 'block'
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          padding: '0.25rem',
                          fontSize: '0.75rem',
                          textAlign: 'center',
                          color: 'white',
                          background: 'rgba(0,0,0,0.5)',
                          borderRadius: '0 0 4px 4px'
                        }}
                      >
                        Cliquer pour changer
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeImage(qIndex)}
                      style={{ display: 'block', marginTop: '0.5rem' }}
                    >
                      Annuler l&apos;image
                    </button>
                  </div>
                )}
              </div>

              <div className="options-list">
                <label>Options (sélectionnez la bonne réponse) :</label>
                {question.options.map((option, oIndex) => (
                  <div key={`q-${qIndex}-o-${oIndex}`} className="option-item animate-in-option" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <input type="radio" name={`correct-${qIndex}`} checked={option.isCorrect} onChange={() => setCorrectOption(qIndex, oIndex)} />
                    <input type="text" value={option.text} onChange={(e) => updateOption(qIndex, oIndex, e.target.value)} placeholder={`Option ${oIndex + 1}`} required style={{ flex: 1 }} />
                    {question.options.length > 2 && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeOption(qIndex, oIndex)}>×</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => addOption(qIndex)} style={{ marginTop: '0.5rem' }}>
                  <FaPlus /> Ajouter une Option
                </button>
              </div>
            </div>
          </ScrollReveal>
        ))}

        <ScrollReveal>
          <button type="button" className="btn btn-secondary" onClick={addQuestion} style={{ marginBottom: '2rem' }}>
            + Ajouter une Question Manuellement
          </button>
        </ScrollReveal>

        {validationResult && (
          <ScrollReveal>
            <div className="validation-result" style={{ background: validationResult.isValid ? '#d4edda' : '#fff3cd', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', color: '#333' }}>
              <h4><FaCheckDouble /> Rapport de Validation IA</h4>
              <p><strong>Feedback:</strong> {validationResult.feedback}</p>
              {validationResult.warnings && validationResult.warnings.length > 0 && (
                <ul>
                  {validationResult.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                </ul>
              )}
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal animation="reveal-fade-in" delay={100}>
          <div className="form-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/professor/dashboard')}>Annuler</button>
            <button type="button" className="btn btn-secondary" onClick={handleValidateExam} disabled={aiLoading}>
              <FaCheckDouble /> Vérifier le QCM (IA)
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || aiLoading}>
              {loading
                ? (isEditMode ? 'Enregistrement...' : 'Création...')
                : (isEditMode ? 'Enregistrer les modifications' : 'Créer l\'Examen')}
            </button>
          </div>
        </ScrollReveal>
      </form>

      <PremiumTimePicker 
        isOpen={isTimePickerOpen} 
        onClose={() => setIsTimePickerOpen(false)} 
        initialTime={timeObject} 
        onConfirm={handleTimeConfirm} 
      />

      <PremiumOptionSelector 
        isOpen={isTimerTypeSelectorOpen}
        onClose={() => setIsTimerTypeSelectorOpen(false)}
        title="Gestion du temps"
        options={timerTypeOptions}
        currentValue={timerType}
        onSelect={setTimerType}
      />

      <PremiumOptionSelector 
        isOpen={isScoringSelectorOpen}
        onClose={() => setIsScoringSelectorOpen(false)}
        title="Système de Notation"
        options={scoringSystemOptions}
        currentValue={scoringSystem}
        onSelect={setScoringSystem}
      />
    </div>
  );
}

export default ExamCreator;

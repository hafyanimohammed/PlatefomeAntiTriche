import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSubmissionResult } from '../api/examApi';
import { useToast } from '../components/ToastProvider';
import ResultCard from '../components/ResultCard';
import { FaCheckCircle } from 'react-icons/fa';

function ResultsPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResult();
  }, [submissionId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      console.log('Fetching result for submission:', submissionId);
      const data = await getSubmissionResult(submissionId);
      console.log('Result data:', data);
      setResult(data);
      setError(null);
      toast.success('Results loaded successfully!');
    } catch (err) {
      console.error('Error loading results:', err);
      setError('Failed to load results');
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="results-page">
      <div className="loading">Loading your results...</div>
    </div>
  );
  
  if (error) return (
    <div className="results-page">
      <div className="error-message">{error}</div>
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button className="btn btn-primary" onClick={() => navigate('/student/join')}>
          Take Another Exam
        </button>
      </div>
    </div>
  );
  
  if (!result) return (
    <div className="results-page">
      <div className="error-message">No results found</div>
    </div>
  );

  const percentage = result.totalQuestions > 0 
    ? Math.round((result.score / result.totalQuestions) * 100) 
    : 0;

  return (
    <div className="results-page">
      <div className="results-container">
        {/* Success Message */}
        <div className="success-banner">
          <div className="success-icon"><FaCheckCircle /></div>
          <h1>Exam Submitted Successfully!</h1>
          <p className="success-subtitle">Thank you for completing the exam</p>
        </div>
        
        {/* Score Display */}
        <ResultCard result={result} percentage={percentage} />

        {/* Actions */}
        <div className="results-actions">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/student/join')}>
            Take Another Exam
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResultsPage;

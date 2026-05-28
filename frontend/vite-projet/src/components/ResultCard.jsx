import { FaTrophy, FaThumbsUp, FaBookReader, FaDumbbell } from 'react-icons/fa';

function ResultCard({ result, percentage }) {
  const getGradeColor = (percentage) => {
    if (percentage >= 80) return 'grade-excellent';
    if (percentage >= 60) return 'grade-good';
    if (percentage >= 40) return 'grade-average';
    return 'grade-poor';
  };

  const getGradeMessage = (percentage) => {
    if (percentage >= 80) return <><FaTrophy /> Excellent!</>;
    if (percentage >= 60) return <><FaThumbsUp /> Good job!</>;
    if (percentage >= 40) return <><FaBookReader /> Keep practicing!</>;
    return <><FaDumbbell /> Don't give up!</>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="result-card">
      <div className="result-header">
        <h2>{result.studentName}</h2>
        <p className="submission-date">Submitted: {formatDate(result.submittedAt)}</p>
      </div>

      <div className="score-display">
        <div className={`score-circle ${getGradeColor(percentage)}`}>
          <span className="score-percentage">{percentage}%</span>
        </div>
        <div className="score-details">
          <p className="score-text">
            <strong>{result.score}</strong> out of <strong>{result.totalQuestions}</strong> correct
          </p>
          <p className="grade-message">{getGradeMessage(percentage)}</p>
        </div>
      </div>

      <div className="score-breakdown">
        <div className="breakdown-item">
          <span className="label">Correct Answers:</span>
          <span className="value correct">{result.score}</span>
        </div>
        <div className="breakdown-item">
          <span className="label">Incorrect Answers:</span>
          <span className="value incorrect">{result.totalQuestions - result.score}</span>
        </div>
        <div className="breakdown-item">
          <span className="label">Total Questions:</span>
          <span className="value">{result.totalQuestions}</span>
        </div>
      </div>
    </div>
  );
}

export default ResultCard;
